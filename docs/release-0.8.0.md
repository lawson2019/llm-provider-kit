# Release Notes — llm-provider-kit 0.8.0（ACP 配置）

> 发布日期：2026-12-28 ｜ 仓库：[`lawson2019/llm-provider-kit`](https://github.com/lawson2019/llm-provider-kit) ｜ 许可证：MIT
> 在线页面：<https://lawson2019.github.io/llm-provider-kit/acp/>

## 本版重点

**加入 ACP（Agent Client Protocol）配置目录，给编码 Agent 一个可读取的入口链接。** 把 <https://lawson2019.github.io/llm-provider-kit/acp.md> 交给编码 Agent，它读取同目录的 `acp.json` 后即可为当前项目生成可用的 ACP 配置。

- **Agent 指南**：`acp.md` — 可直接复制的提示词、Zed / JetBrains 配置形态、15 个 Agent 命令表、5 种 Provider 绑定规则、合并与安全约束、验证与排错。
- **机器可读目录**：`acp.json` — 官方 ACP Registry 2026-12-28 快照（15 个 Agent，`npx` 包固定版本、`binary` 型标注安装前提）、Zed / JetBrains `agent_servers` 示例、Provider 绑定模板与来源。
- **可视化说明页**：`/acp/` — 入口链接与提示词一键复制、Agent 命令复制、绑定模板与客户端 JSON 示例。
- **Provider 绑定（按协议，不按品牌）**：
  - Claude Agent → `anthropic-messages`：`ANTHROPIC_BASE_URL` / `ANTHROPIC_MODEL`，凭证按 `auth.scheme` 映射到 `ANTHROPIC_AUTH_TOKEN` / `ANTHROPIC_API_KEY` / `ANTHROPIC_CUSTOM_HEADERS`。
  - Codex → `openai-responses`：`~/.codex/config.toml` 的 `[model_providers.<id>]`（`wire_api = "responses"`）。
  - OpenCode → `openai-chat` / `openai-responses`：项目 `opencode.json`。
  - Qwen Code → `openai-chat` / `openai-responses` / `anthropic-messages`：`~/.qwen/settings.json`（数组形 `modelProviders`）。
  - Gemini CLI → `gemini-native`：`GEMINI_API_KEY` / `GEMINI_MODEL`（自定义网关加 `GOOGLE_GEMINI_BASE_URL`）。
- **入口接入**：`manifest.json`（`resources.acp` / `acpGuide` / `acpData`、raw 回退、`acpPrompt`）、`llms.txt`、`SKILL.md`、6 语言 README、Demo 介绍区按钮。
- **校验**：`scripts/test-acp.mjs` 校验 Agent / 绑定 / 示例接入点与 `providers.json` 一致、指南与页面同步、不含真实 Key 形态；`build-acp.mjs` 重新生成 `acp/index.html`，`validate.yml` 检查是否同步；`pages.yml` 发布 `/acp/`、`/acp.md`、`/acp.json`。

## 数据与快照

| 项 | 值 |
|---|---|
| 版本 | `0.8.0`（与 `package.json`、`manifest.json` 一致） |
| ACP Registry 快照 | 2026-12-28（<https://cdn.agentclientprotocol.com/registry/v1/latest/registry.json>） |
| ACP Agent 条目 | 15 个（5 个带 Provider 绑定：`claude-acp`、`codex-acp`、`gemini`、`qwen-code`、`opencode`） |
| 客户端形态 | Zed、JetBrains AI Assistant |
| Provider 注册表 | 108 个 Provider / 142 个接入点（未变） |
| 运行时要求 | Node.js ≥ 18（仅构建 / 校验脚本需要；读取 `acp.md` / `acp.json` 无运行时要求） |

## 公开链接

| 资源 | URL |
|---|---|
| ACP 说明页 | <https://lawson2019.github.io/llm-provider-kit/acp/> |
| ACP 指南（给 Agent） | <https://lawson2019.github.io/llm-provider-kit/acp.md> |
| ACP 机器可读目录 | <https://lawson2019.github.io/llm-provider-kit/acp.json> |
| raw 回退 | <https://raw.githubusercontent.com/lawson2019/llm-provider-kit/main/acp.md> |
| Provider 注册表 | <https://lawson2019.github.io/llm-provider-kit/data/providers.json> |
| 在线 Demo | <https://lawson2019.github.io/llm-provider-kit/> |

## 验证

```bash
node bin/cli.mjs validate
npm test
npm run test:demo
npm run test:scaffold
npm run build:acp
npm run test:acp
npm run build:demo
npm pack --dry-run
```

## 已知边界

- ACP Registry 条目会随时间更新；`acp.json` 是 2026-12-28 快照，升级版本前请查官方 Registry。
- 只为 5 个 Agent 提供了第三方 Provider 绑定；其余 10 个 Agent 只保证 ACP 启动命令，不提供 Provider 映射。
- Provider 绑定只覆盖 `acp.json` `acceptsProtocols` 列出的协议；`moonshot-kimi` 的 `kimi-code` 接入面路径含 `?beta=true`，Claude Agent 的 env 绑定无法表达，已在指南中列为不支持。
- `binary` 型 Agent（OpenCode、goose、Cursor、Junie）需要先按官方文档安装并确保命令在 `PATH`。
- 真实 API Key 仍不应写入仓库；`acp.md` / `acp.json` / `/acp/` 中只使用 `<YOUR_API_KEY>` 等占位符。