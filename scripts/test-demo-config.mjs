#!/usr/bin/env node
/**
 * Demo 与核心库的请求配置一致性 + 脱敏回归。
 * Demo 是单文件，必须自带一份纯函数；这里从模板提取并逐 Provider/端点比对。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getFormFields, buildRequestConfig } from '../src/fields.mjs';
import { loadRegistry } from '../src/node.mjs';

const { registry } = await loadRegistry();
const template = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../demo/template.html'), 'utf8');
const start = template.indexOf('function interpolate');
const end = template.indexOf('function renderProviderDetail');
assert.ok(start > 0 && end > start, '无法从 demo/template.html 提取配置函数');

const promptStart = template.indexOf('function aiPromptScope');
const promptEnd = template.indexOf('async function copyAiPrompt');
assert.ok(promptStart > 0 && promptEnd > promptStart, '无法从 demo/template.html 提取 AI 提示词函数');

const sandbox = {
  console,
  lang: 'zh',
  DATA: {
    providers: registry.providers.map((provider) => ({ ...provider, formFields: getFormFields(provider) })),
  },
  state: { scope: 'all', customIds: new Set(), showIcons: true, modelCache: {}, customModels: {} },
  // 轻量 stub：提示词里只用到这些展示辅助函数
  t: (key, vars = {}) => Object.entries(vars).reduce((text, [k, v]) => text.replaceAll(`{${k}}`, String(v)), {
    scopeAll: '全部 {n}',
    scopeCommon: '常用 {n}',
    scopeCustom: '自定义 {n}',
  }[key] ?? key),
  catLabel: (value) => value,
  kindLabel: (value) => value,
  optLabel: (value) => value ?? '',
  locField: (field) => field,
  customModelsFor: (provider) => sandbox.state.customModels[provider.id] ?? [],
  providerIdsForScope: (scope = sandbox.state.scope) => new Set(
    scope === 'custom'
      ? sandbox.state.customIds
      : sandbox.DATA.providers.map((provider) => provider.id),
  ),
};
vm.createContext(sandbox);
vm.runInContext(
  `${template.slice(start, end)}\nglobalThis.__buildConfig = buildConfig;`,
  sandbox,
);
vm.runInContext(
  `${template.slice(promptStart, promptEnd)}\nglobalThis.__buildAiPrompt = buildAiPrompt;`,
  sandbox,
);

const demoBuildConfig = sandbox.__buildConfig;
const normalize = (value) => JSON.parse(JSON.stringify(value));
const secretValue = 'sk-live-DEMO-SECRET-1234567890';
const maskedValue = `${secretValue.slice(0, 4)}…${secretValue.slice(-4)}`;

function maskDeep(value) {
  if (typeof value === 'string') return value.replaceAll(secretValue, maskedValue);
  if (Array.isArray(value)) return value.map(maskDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, maskDeep(item)]));
  }
  return value;
}
let checked = 0;

for (const provider of registry.providers) {
  const fields = getFormFields(provider);
  const secretField = fields.find((field) => field.secret === true);
  const endpoints = provider.endpoints?.length ? provider.endpoints : [null];

  for (const endpoint of endpoints) {
    const values = { model: 'test-model', timeout: 60 };
    for (const field of fields) {
      if (field.default !== undefined) values[field.key] = field.default;
    }
    if (secretField) values[secretField.key] = secretValue;
    if (endpoint) values.endpoint = endpoint.id;

    const core = maskDeep(buildRequestConfig(provider, values));
    const demo = demoBuildConfig({ ...provider, formFields: fields }, values);
    for (const key of ['baseURL', 'endpoint', 'protocol', 'path', 'requestURL', 'headers', 'query', 'missing', 'authMode']) {
      if (key === 'headers' && (provider.auth?.scheme === 'aws-sigv4' || endpoint?.auth?.scheme === 'aws-sigv4')) continue;
      assert.deepEqual(normalize(demo[key]), normalize(core[key]), `${provider.id}/${endpoint?.id ?? 'default'} ${key}`);
    }
    assert.equal(
      JSON.stringify(demo).includes(secretValue),
      false,
      `${provider.id}/${endpoint?.id ?? 'default'} 的预览泄露了原始密钥`,
    );
    checked += 1;
  }
}

// ============ AI 提示词：秘密字段一律不得进入提示词 ============
const demoBuildPrompt = sandbox.__buildAiPrompt;
let promptChecked = 0;
for (const provider of registry.providers) {
  const fields = getFormFields(provider);
  const values = { model: 'test-model', timeout: 60 };
  for (const field of fields) {
    if (field.default !== undefined) values[field.key] = field.default;
    if (field.secret === true || field.type === 'password') values[field.key] = secretValue;
  }
  // 即使某条遗留数据把 apiKey 标成普通文本，也必须被键名规则拦下
  const asText = { ...provider, formFields: fields.map((field) => (field.type === 'password' ? { ...field, type: 'text', secret: false } : field)) };
  const prompt = demoBuildPrompt(asText, values);
  assert.equal(prompt.includes(secretValue), false, `${provider.id} 的 AI 提示词泄露了密钥`);
  assert.ok(!/^\s*-\s*API Key/m.test(prompt), `${provider.id} 的 AI 提示词包含 Key 字段行`);
  promptChecked += 1;
}

// 自定义模型、范围、图标开关、语言切换都应进入提示词
const sglang = registry.getProvider('sglang');
const sglangValues = { model: 'my-finetune', modelLabel: 'My Finetune', customModel: true, apiKey: secretValue };
sandbox.state.customModels = { sglang: [{ id: 'my-finetune', label: 'My Finetune' }] };
sandbox.state.modelCache = { sglang: { models: ['a', 'b'] } };
const zhPrompt = demoBuildPrompt({ ...sglang, formFields: getFormFields(sglang) }, sglangValues);
assert.ok(zhPrompt.includes('my-finetune'), '自定义模型应进入提示词');
assert.ok(zhPrompt.includes('（显示名：My Finetune）'), '自定义模型显示名应进入提示词');
assert.ok(zhPrompt.includes('- 已拉取的模型数：2'), '已拉取模型数应进入提示词');
assert.equal(zhPrompt.includes(secretValue), false, 'SGLang 提示词不应包含密钥');
sandbox.state.showIcons = false;
sandbox.lang = 'en';
const enPrompt = demoBuildPrompt({ ...sglang, formFields: getFormFields(sglang) }, sglangValues);
assert.ok(enPrompt.includes('Selected configuration'), '英文界面应生成英文提示词');
assert.ok(enPrompt.includes('Provider icons: hide'), '图标开关应进入提示词');
assert.equal(enPrompt.includes(secretValue), false, '英文提示词不应包含密钥');

console.log(`demo config ok: ${checked} provider/endpoint combinations, secrets masked; ${promptChecked} AI prompts exclude secrets`);
