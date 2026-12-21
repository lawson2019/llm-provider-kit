/**
 * schemas/provider.schema.json 的类型占位。
 * 实际内容为 JSON Schema（draft 2020-12）；这里给出顶层常用字段，其余键按未知处理。
 */
declare const schema: {
  $schema?: string;
  $id?: string;
  title?: string;
  type: 'object';
  $defs?: Record<string, unknown>;
  [key: string]: unknown;
};

export default schema;