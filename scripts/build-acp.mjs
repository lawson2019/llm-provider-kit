/**
 * 把 acp.json + Provider 计数注入 acp/template.html，产出 acp/index.html。
 * 用法：node scripts/build-acp.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const acp = JSON.parse(await readFile(path.join(REPO_ROOT, 'acp.json'), 'utf8'));
const providersData = JSON.parse(await readFile(path.join(REPO_ROOT, 'data/providers.json'), 'utf8'));

const payload = {
  acp,
  stats: {
    providers: providersData.providers.length,
    endpoints: providersData.providers.reduce((sum, provider) => sum + provider.endpoints.length, 0),
  },
};

const templatePath = path.join(REPO_ROOT, 'acp/template.html');
const outputPath = path.join(REPO_ROOT, 'acp/index.html');
const template = await readFile(templatePath, 'utf8');
const placeholder = '/*__ACP__*/ {}';
if (!template.includes(placeholder)) {
  throw new Error('acp/template.html 里找不到 /*__ACP__*/ {} 占位符');
}

const json = JSON.stringify(payload).replaceAll('<', '\\u003c');
const html = template.replace(placeholder, json);
await writeFile(outputPath, html, 'utf8');
console.log(`acp/index.html 已生成：${acp.agents.length} agents，${acp.providerBindings.length} bindings，${(html.length / 1024).toFixed(1)} KB`);