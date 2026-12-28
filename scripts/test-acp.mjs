#!/usr/bin/env node
/**
 * ACP 配置目录、Agent 指南、静态页与 Provider 注册表的一致性回归。
 * 用法：node scripts/test-acp.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const acp = JSON.parse(read('acp.json'));
const providers = JSON.parse(read('data/providers.json')).providers;
const guide = read('acp.md');
const template = read('acp/template.html');
const pagePath = join(ROOT, 'acp/index.html');
assert.ok(existsSync(pagePath), '缺少 acp/index.html，请先运行 node scripts/build-acp.mjs');
const page = read('acp/index.html');

const BASE = 'https://lawson2019.github.io/llm-provider-kit/';
const RAW = 'https://raw.githubusercontent.com/lawson2019/llm-provider-kit/main/';
const PROTOCOLS = new Set(['openai-chat', 'openai-responses', 'anthropic-messages', 'gemini-native']);

// 1) 基础契约
assert.equal(acp.schemaVersion, 1);
assert.match(acp.updatedAt, /^\d{4}-\d{2}-\d{2}$/);
assert.equal(acp.canonical.page, `${BASE}acp/`);
assert.equal(acp.canonical.guide, `${BASE}acp.md`);
assert.equal(acp.canonical.data, `${BASE}acp.json`);
assert.equal(acp.canonical.fallbackGuide, `${RAW}acp.md`);
assert.equal(acp.canonical.fallbackData, `${RAW}acp.json`);
assert.equal(acp.providerRegistry.providers, `${BASE}data/providers.json`);
assert.equal(acp.providerRegistry.manifest, `${BASE}manifest.json`);
assert.match(acp.standard.registrySnapshot, /^\d{4}-\d{2}-\d{2}$/);
assert.match(acp.standard.registryJson, /^https:\/\/cdn\.agentclientprotocol\.com\/registry\/v1\/latest\/registry\.json$/);

// 1b) 与 manifest / package / llms / SKILL / Demo 的入口一致
const manifest = JSON.parse(read('manifest.json'));
const pkg = JSON.parse(read('package.json'));
const llms = read('llms.txt');
const skill = read('skills/llm-provider-kit/SKILL.md');
const demoTemplate = read('demo/template.html');
const demoIndex = read('demo/index.html');
assert.equal(manifest.version, pkg.version, 'manifest 与 package 版本应一致');
assert.equal(manifest.updatedAt, acp.updatedAt, 'manifest 与 acp.json 的 updatedAt 应一致');
assert.equal(manifest.resources.acp, acp.canonical.page);
assert.equal(manifest.resources.acpGuide, acp.canonical.guide);
assert.equal(manifest.resources.acpData, acp.canonical.data);
assert.equal(manifest.fallbacks.acpGuide, acp.canonical.fallbackGuide);
assert.equal(manifest.fallbacks.acpData, acp.canonical.fallbackData);
assert.ok(manifest.acpPrompt.includes('agent_servers'), 'manifest.acpPrompt 应说明 agent_servers');
assert.ok(pkg.files.includes('acp.md') && pkg.files.includes('acp.json'), 'npm files 应包含 acp.md / acp.json');
assert.equal(pkg.scripts['build:acp'], 'node scripts/build-acp.mjs');
assert.ok(pkg.scripts['test:all'].includes('test:acp'));
assert.ok(llms.includes(acp.canonical.page) && llms.includes('acp.json'), 'llms.txt 应列出 ACP 入口');
assert.ok(skill.includes('acp.md') && skill.includes('acp.json'), 'SKILL.md 应引用 ACP 文件');
assert.ok(demoTemplate.includes('id="introAcp"') && demoTemplate.includes(acp.canonical.page), 'Demo 模板缺少 ACP 入口');
assert.ok(demoIndex.includes('id="introAcp"') && demoIndex.includes(acp.canonical.page), 'Demo 产物缺少 ACP 入口（请重新 build-demo）');
assert.ok(existsSync(join(ROOT, 'docs/release-0.8.0.md')), '缺少 docs/release-0.8.0.md');

// 2) 客户端形态：Zed 自定义条目必须带 type=custom；JetBrains 不应带 type
const zed = acp.clientShapes.find((c) => c.id === 'zed');
const jetbrains = acp.clientShapes.find((c) => c.id === 'jetbrains');
assert.ok(zed && jetbrains, '缺少 Zed / JetBrains 客户端形态');
assert.equal(zed.topLevelKey, 'agent_servers');
assert.equal(jetbrains.topLevelKey, 'agent_servers');
const zedEntry = Object.values(zed.example.agent_servers)[0];
const jbEntry = Object.values(jetbrains.example.agent_servers)[0];
assert.equal(zedEntry.type, 'custom');
assert.equal(jbEntry.type, undefined);
for (const entry of [zedEntry, jbEntry]) {
  assert.ok(entry.command);
  assert.ok(Array.isArray(entry.args) && entry.args.length > 0);
  assert.ok(entry.env && entry.env.ANTHROPIC_BASE_URL && entry.env.ANTHROPIC_MODEL);
}

// 3) Agent 目录：ID 唯一、字段完整、npx 命令带明确版本
const agentIds = new Set();
const bindingIds = new Set(acp.providerBindings.map((b) => b.id));
for (const agent of acp.agents) {
  assert.ok(agent.id && agent.name && agent.version && agent.source, `${agent.id ?? '?'} 字段不完整`);
  assert.ok(!agentIds.has(agent.id), `重复的 Agent ID: ${agent.id}`);
  agentIds.add(agent.id);
  assert.match(agent.version, /^\d+(?:\.\d+)+(?:[-.][\w.]+)?$/);
  assert.ok(agent.command, `${agent.id} 缺少 command`);
  assert.ok(Array.isArray(agent.args) && agent.args.length > 0, `${agent.id} 缺少 args`);
  if (agent.install === 'npx') {
    assert.equal(agent.command, 'npx');
    assert.equal(agent.args[0], '-y');
    assert.match(agent.args[1], /^(@?[\w./-]+)@\d+\.\d+/, `${agent.id} 的 npx 包必须带明确版本`);
  } else if (agent.install === 'binary') {
    assert.equal(agent.command, agent.command.trim().split(/\s+/)[0]);
    assert.ok(agent.installNote, `${agent.id} 是 binary 型，必须写 installNote`);
  } else {
    assert.fail(`${agent.id} 的 install 必须是 npx 或 binary`);
  }
  if (agent.providerBinding !== null) {
    assert.ok(bindingIds.has(agent.providerBinding), `${agent.id} 引用了不存在的绑定 ${agent.providerBinding}`);
  }
}
assert.ok(acp.agents.length >= 12, 'Agent 数量过少，检查是否漏掉 Registry 条目');

// 4) Provider 绑定：Agent 双向引用一致，协议在数据里真实存在，示例地址能在 providers.json 找到
const endpointPairs = new Set();
const endpointProtocols = new Set();
const endpointByBase = new Map();
for (const provider of providers) {
  for (const endpoint of provider.endpoints) {
    endpointProtocols.add(endpoint.protocol);
    endpointPairs.add(`${provider.id}/${endpoint.id}/${endpoint.protocol}/${endpoint.baseURL}`);
    endpointByBase.set(endpoint.baseURL, { provider, endpoint });
  }
}
for (const binding of acp.providerBindings) {
  assert.ok(binding.id && binding.name, '绑定缺少 id/name');
  assert.ok(Array.isArray(binding.agentIds) && binding.agentIds.length > 0, `${binding.id} 缺少 agentIds`);
  assert.ok(Array.isArray(binding.acceptsProtocols) && binding.acceptsProtocols.length > 0, `${binding.id} 缺少 acceptsProtocols`);
  for (const protocol of binding.acceptsProtocols) {
    assert.ok(PROTOCOLS.has(protocol), `${binding.id} 含未知协议 ${protocol}`);
    assert.ok(endpointProtocols.has(protocol), `${binding.id} 的协议 ${protocol} 在 providers.json 中没有任何接入点`);
  }
  for (const agentId of binding.agentIds) {
    assert.ok(agentIds.has(agentId), `${binding.id} 引用了不存在的 Agent ${agentId}`);
    const agent = acp.agents.find((item) => item.id === agentId);
    assert.equal(agent.providerBinding, binding.id, `${agentId} 与 ${binding.id} 的引用不一致`);
  }
  assert.ok(binding.where && typeof binding.where === 'string', `${binding.id} 缺少 where`);
  assert.ok(Array.isArray(binding.unsupported) && binding.unsupported.length > 0, `${binding.id} 缺少 unsupported`);
  assert.ok(Array.isArray(binding.sources) && binding.sources.length > 0, `${binding.id} 缺少 sources`);
}

function assertRealExample(bindingId, baseURL, protocol) {
  const hit = [...endpointByBase.values()].find(
    ({ provider, endpoint }) => endpoint.baseURL === baseURL && endpoint.protocol === protocol && endpointPairs.has(`${provider.id}/${endpoint.id}/${protocol}/${baseURL}`),
  );
  assert.ok(hit, `${bindingId} 的示例地址 ${baseURL} (${protocol}) 在 providers.json 里找不到对应接入点`);
  return hit;
}

const claudeBinding = acp.providerBindings.find((b) => b.id === 'claude-agent');
assert.deepEqual(claudeBinding.acceptsProtocols, ['anthropic-messages']);
assertRealExample('claude-agent', claudeBinding.example.env.ANTHROPIC_BASE_URL, 'anthropic-messages');

const codexBinding = acp.providerBindings.find((b) => b.id === 'codex');
assert.deepEqual(codexBinding.acceptsProtocols, ['openai-responses']);
assert.match(codexBinding.exampleConfigToml, /wire_api = "responses"/);
assert.match(codexBinding.exampleConfigToml, /env_key = "ACP_PROVIDER_API_KEY"/);
const codexUrl = codexBinding.exampleConfigToml.match(/base_url = "([^"]+)"/)?.[1];
assert.ok(codexUrl, 'Codex 示例缺少 base_url');
assertRealExample('codex', codexUrl, 'openai-responses');

const opencodeBinding = acp.providerBindings.find((b) => b.id === 'opencode');
const opencodeBase = opencodeBinding.example.provider.deepseek.options.baseURL;
assertRealExample('opencode', opencodeBase, 'openai-chat');
assert.ok(opencodeBinding.example.provider.deepseek.options.apiKey.includes('{env:'));

const qwenBinding = acp.providerBindings.find((b) => b.id === 'qwen-code');
const qwenModel = qwenBinding.example.modelProviders.openai[0];
assert.equal(qwenModel.envKey, 'ACP_PROVIDER_API_KEY');
assertRealExample('qwen-code', qwenModel.baseUrl, 'openai-chat');
assert.equal(qwenBinding.example.security.auth.selectedType, 'openai');

const geminiBinding = acp.providerBindings.find((b) => b.id === 'gemini-cli');
assert.deepEqual(geminiBinding.acceptsProtocols, ['gemini-native']);
assert.ok(geminiBinding.example.GEMINI_API_KEY && geminiBinding.example.GEMINI_MODEL);

// 5) 指南覆盖：所有 Agent / 绑定 / 命令都出现在 acp.md
for (const agent of acp.agents) {
  assert.ok(guide.includes(agent.id), `acp.md 缺少 Agent ${agent.id}`);
  assert.ok(guide.includes(agent.args[1] || agent.command), `acp.md 缺少 ${agent.id} 的命令`);
}
for (const binding of acp.providerBindings) {
  assert.ok(guide.includes(binding.id), `acp.md 缺少绑定 ${binding.id}`);
}
assert.ok(guide.includes(acp.canonical.guide), 'acp.md 缺少自身入口链接');
assert.ok(guide.includes(acp.canonical.data), 'acp.md 缺少 acp.json 链接');
assert.ok(guide.includes('agent_servers'), 'acp.md 缺少 agent_servers 说明');
assert.ok(guide.includes('"type": "custom"'), 'acp.md 缺少 Zed type=custom 示例');
assert.ok(!guide.includes('agents.json'), 'acp.md 不应再指向旧的 agents.json');

// 6) 静态页：已注入数据、占位符已替换、关键内容可被检索
assert.ok(!page.includes('/*__ACP__*/ {}'), 'acp/index.html 仍是模板，请重新运行 build-acp.mjs');
assert.ok(page.includes('"schemaVersion":1'), 'acp/index.html 未内嵌 acp.json 数据');
assert.ok(page.includes(acp.canonical.guide), 'acp/index.html 缺少入口链接');
assert.ok(page.includes('copyPromptBtn') && page.includes('agentRows') && page.includes('bindingCards'));
for (const agent of acp.agents) {
  assert.ok(page.includes(agent.id), `acp/index.html 缺少 Agent ${agent.id}`);
}
for (const binding of acp.providerBindings) {
  assert.ok(page.includes(binding.id), `acp/index.html 缺少绑定 ${binding.id}`);
}
assert.ok(!page.includes('</script>\n</script>'), 'acp/index.html 出现异常的脚本闭合');
assert.ok(!/\bsk-[A-Za-z0-9_-]{12,}/.test(guide + JSON.stringify(acp) + template), 'ACP 文件中不应出现真实 Key');

// 7) 模板与构建一致（确保手改 index.html 会被发现）
assert.ok(template.includes('/*__ACP__*/ {}'), 'acp/template.html 缺少数据占位符');

console.log(`acp ok: ${acp.agents.length} agents / ${acp.providerBindings.length} bindings / ${page.length} bytes`);