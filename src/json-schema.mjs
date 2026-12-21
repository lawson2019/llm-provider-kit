/**
 * 轻量 JSON Schema 校验（零依赖），用于让 `validate` 与公开的 provider.schema.json 保持一致。
 *
 * 只实现本仓库 schema 用到的关键字：
 * $ref / type / enum / const / required / properties / additionalProperties /
 * propertyNames / items / minItems / minLength / minimum / maximum /
 * allOf / if / then / else / format(uri)。
 */

function resolveRef(schema, root) {
  let node = schema;
  while (node && typeof node === 'object' && typeof node.$ref === 'string') {
    const ref = node.$ref;
    if (!ref.startsWith('#/')) throw new Error(`不支持的 $ref：${ref}`);
    node = ref
      .slice(2)
      .split('/')
      .reduce((acc, part) => acc?.[part.replace(/~1/g, '/').replace(/~0/g, '~')], root);
  }
  return node;
}

function typeOf(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number';
  return typeof value;
}

function matchesType(value, expected) {
  const actual = typeOf(value);
  if (expected === 'number') return actual === 'number' || actual === 'integer';
  return actual === expected;
}

function isUri(value) {
  return typeof value === 'string' && /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value);
}

/**
 * @returns {{ path: string, message: string }[]} 空数组表示通过。
 */
export function validateAgainstSchema(value, schema, root = schema, path = '$') {
  const errors = [];
  const node = resolveRef(schema, root);
  if (!node || typeof node !== 'object') return errors;

  if (node.allOf) {
    for (const sub of node.allOf) errors.push(...validateAgainstSchema(value, sub, root, path));
  }

  if (node.if) {
    const cond = validateAgainstSchema(value, node.if, root, path);
    if (cond.length === 0 && node.then) {
      errors.push(...validateAgainstSchema(value, node.then, root, path));
    } else if (cond.length > 0 && node.else) {
      errors.push(...validateAgainstSchema(value, node.else, root, path));
    }
  }

  if (node.type) {
    const expected = Array.isArray(node.type) ? node.type : [node.type];
    if (!expected.some((t) => matchesType(value, t))) {
      errors.push({ path, message: `type 应为 ${expected.join(' / ')}，实际 ${typeOf(value)}` });
      return errors;
    }
  }

  if (node.const !== undefined && value !== node.const) {
    errors.push({ path, message: `应为常量 ${JSON.stringify(node.const)}` });
  }
  if (node.enum && !node.enum.includes(value)) {
    errors.push({ path, message: `应为 ${node.enum.join(' / ')} 之一，实际 ${JSON.stringify(value)}` });
  }

  if (typeof value === 'string') {
    if (node.minLength !== undefined && value.length < node.minLength) {
      errors.push({ path, message: `长度不能小于 ${node.minLength}` });
    }
    if (node.format === 'uri' && !isUri(value)) {
      errors.push({ path, message: `应为 uri` });
    }
  }

  if (typeof value === 'number') {
    if (node.minimum !== undefined && value < node.minimum) {
      errors.push({ path, message: `不能小于 ${node.minimum}` });
    }
    if (node.maximum !== undefined && value > node.maximum) {
      errors.push({ path, message: `不能大于 ${node.maximum}` });
    }
  }

  if (Array.isArray(value)) {
    if (node.minItems !== undefined && value.length < node.minItems) {
      errors.push({ path, message: `至少需要 ${node.minItems} 项` });
    }
    if (node.items) {
      value.forEach((item, index) => {
        errors.push(...validateAgainstSchema(item, node.items, root, `${path}[${index}]`));
      });
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    if (Array.isArray(node.required)) {
      for (const key of node.required) {
        if (!Object.hasOwn(value, key)) {
          errors.push({ path, message: `缺少必填字段 ${key}` });
        }
      }
    }
    if (node.propertyNames?.enum) {
      for (const key of Object.keys(value)) {
        if (!node.propertyNames.enum.includes(key)) {
          errors.push({ path: `${path}.${key}`, message: `未知字段（propertyNames 不允许）` });
        }
      }
    }
    const props = node.properties ?? {};
    for (const [key, child] of Object.entries(value)) {
      if (Object.hasOwn(props, key)) {
        errors.push(...validateAgainstSchema(child, props[key], root, `${path}.${key}`));
      } else if (node.additionalProperties === false) {
        errors.push({ path: `${path}.${key}`, message: `未知字段（additionalProperties: false）` });
      } else if (node.additionalProperties && typeof node.additionalProperties === 'object') {
        errors.push(
          ...validateAgainstSchema(child, node.additionalProperties, root, `${path}.${key}`),
        );
      }
    }
  }

  return errors;
}