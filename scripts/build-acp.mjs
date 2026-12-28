/**
 * 把 acp.json + Provider 计数注入 acp/template.html，产出 acp/index.html。
 * 用法：node scripts/build-acp.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { embedAcpIcons } from './acp-icons.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const acp = JSON.parse(await readFile(path.join(REPO_ROOT, 'acp.json'), 'utf8'));
const providersData = JSON.parse(await readFile(path.join(REPO_ROOT, 'data/providers.json'), 'utf8'));

const acpIcons = embedAcpIcons(acp, REPO_ROOT);
if (acpIcons.missing.length) {
  throw new Error(`acp.json 引用了不存在的图标：${acpIcons.missing.join(', ')}`);
}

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
console.log(`acp/index.html 已生成：${acp.agents.length} agents，${acp.clients.length} clients，${acp.providerBindings.length} bindings，${acpIcons.embedded} 个图标已内嵌，${(html.length / 1024).toFixed(1)} KB`);