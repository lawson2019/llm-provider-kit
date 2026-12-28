# ACP 配置指南（Agent Client Protocol）

> 给编码 Agent 的入口：读完本页，用 [`acp.json`](https://lawson2019.github.io/llm-provider-kit/acp.json) 与 [`providers.json`](https://lawson2019.github.io/llm-provider-kit/data/providers.json) 为当前项目生成可用的 ACP 配置。
>
> - 本页（给 Agent 读）：<https://lawson2019.github.io/llm-provider-kit/acp.md>
> - 机器可读目录：<https://lawson2019.github.io/llm-provider-kit/acp.json>
> - 可视化说明页：<https://lawson2019.github.io/llm-provider-kit/acp/>
> - Provider 注册表：<https://lawson2019.github.io/llm-provider-kit/data/providers.json>
> - 快照日期：**2026-12-28**（ACP Registry 条目会更新；如需更新版本，先查官方 Registry，不要凭空改）
>
> Pages 不可达时，改用 `https://raw.githubusercontent.com/lawson2019/llm-provider-kit/main/` 加相对路径（`acp.md`、`acp.json`、`data/providers.json`）。

## 0. 直接复制给 AI 的提示词

```text
请先读取下面两个公开文件，再为我的项目配置 ACP（Agent Client Protocol）：
1. 规则与模板：https://lawson2019.github.io/llm-provider-kit/acp.md
2. 机器可读目录：https://lawson2019.github.io/llm-provider-kit/acp.json

如果我要接入第三方 LLM Provider，再读取：
3. Provider 注册表：https://lawson2019.github.io/llm-provider-kit/data/providers.json

要求：
- 先问我用哪个 ACP 客户端（Zed 或 JetBrains AI Assistant），以及要启用哪些 ACP Agent。
- 如果我要用第三方 Provider，让我从 providers.json 里选 Provider、接入点和模型；模型 ID 我不知道就先问我，不要编。
- 严格使用 acp.md / acp.json 里的 command、args、env 映射和客户端 JSON 形状；不要自造命令、版本、端点或兼容性。
- 修改前备份我的客户端配置，只合并 agent_servers 条目，保留其它键。
- API Key 用占位符或用户级/已 gitignore 的本地配置，不要写进仓库，不要在输出里打印真实 Key。
- 完成后告诉我改了哪些文件、如何验证、如何回滚。
```

## 1. 先分清 ACP 是什么

- **ACP = Agent Client Protocol**：标准化「代码编辑器 / IDE（客户端）」与「编码 Agent」之间的通信，走 stdio JSON-RPC。参考：[agentclientprotocol.com](https://agentclientprotocol.com)。
- ACP **不是 MCP**（MCP 是 Agent 接工具/数据），也**不是** Agent 之间的协作协议。
- 一份可用的 ACP 配置通常由两部分组成：
  1. **客户端侧的 `agent_servers` 条目**：告诉 Zed / JetBrains 怎么启动 Agent（`command`、`args`、`env`）。
  2. **Agent 自己的 Provider 配置**（可选）：把 Claude Agent、Codex、OpenCode、Qwen Code 或 Gemini CLI 接到第三方 LLM Provider。

## 2. 客户端配置放哪

| 客户端 | 配置文件 | 项目级文件 | 顶层键 | 条目要求 |
|---|---|---|---|---|
| Zed | `~/.config/zed/settings.json` | `.zed/settings.json` | `agent_servers` | 自定义 Agent 条目必须带 `"type": "custom"` |
| JetBrains AI Assistant | `~/.jetbrains/acp.json` | — | `agent_servers` | 条目写 `command` / `args` / `env`，不加 `type` |

Zed 示例（`npx` 型 Agent；`env` 为可选的 Provider 绑定）：

```json
{
  "agent_servers": {
    "Claude Agent": {
      "type": "custom",
      "command": "npx",
      "args": ["-y", "@agentclientprotocol/claude-agent-acp@0.120.1"],
      "env": {
        "ANTHROPIC_BASE_URL": "https://api.deepseek.com/anthropic",
        "ANTHROPIC_API_KEY": "<YOUR_API_KEY>",
        "ANTHROPIC_MODEL": "<MODEL_ID>"
      }
    }
  }
}
```

JetBrains `~/.jetbrains/acp.json` 示例（同样的 Agent，去掉 `type`）：

```json
{
  "agent_servers": {
    "Claude Agent": {
      "command": "npx",
      "args": ["-y", "@agentclientprotocol/claude-agent-acp@0.120.1"],
      "env": {
        "ANTHROPIC_BASE_URL": "https://api.deepseek.com/anthropic",
        "ANTHROPIC_API_KEY": "<YOUR_API_KEY>",
        "ANTHROPIC_MODEL": "<MODEL_ID>"
      }
    }
  }
}
```

> 合并规则：读取现有 JSON → 只新增/更新目标 `agent_servers.<显示名>` → 保留其他键与条目 → 写回前备份（如 `settings.json.bak`）。不要覆盖整份配置。

## 3. 选一个 ACP Agent

以下命令来自官方 ACP Registry 快照（2026-12-28，[registry.json](https://cdn.agentclientprotocol.com/registry/v1/latest/registry.json)）。`npx` 型可以直接写进 `agent_servers`；`binary` 型需要先按来源文档安装并确保命令在 `PATH` 中。

| Agent（显示名） | ACP ID / 版本 | 启动命令（`command` + `args`） | 安装 | 第三方 Provider 绑定 | 来源 |
|---|---|---|---|---|---|
| Claude Agent | `claude-acp` · 0.120.1 | `npx` `-y @agentclientprotocol/claude-agent-acp@0.120.1` | npx | `claude-agent` | [repo](https://github.com/agentclientprotocol/claude-agent-acp) |
| Codex | `codex-acp` · 2.18.0 | `npx` `-y @agentclientprotocol/codex-acp@2.18.0` | npx | `codex` | [repo](https://github.com/agentclientprotocol/codex-acp) |
| Gemini CLI | `gemini` · 0.74.1 | `npx` `-y @google/gemini-cli@0.74.1 --acp` | npx | `gemini-cli` | [repo](https://github.com/google-gemini/gemini-cli) |
| Qwen Code | `qwen-code` · 0.33.1 | `npx` `-y @qwen-code/qwen-code@0.33.1 --acp` | npx | `qwen-code` | [repo](https://github.com/QwenLM/qwen-code) |
| OpenCode | `opencode` · 2.6.7 | `opencode` `acp` | binary | `opencode` | [repo](https://github.com/anomalyco/opencode) |
| GitHub Copilot | `github-copilot-cli` · 1.0.129 | `npx` `-y @github/copilot@1.0.129 --acp` | npx | — | [repo](https://github.com/github/copilot-cli) |
| CodeBuddy Code | `codebuddy-code` · 2.192.0 | `npx` `-y @tencent-ai/codebuddy-code@2.192.0 --acp` | npx | — | [site](https://www.codebuddy.cn/cli/) |
| Kimi Code | `kimi-code` · 2.11.1 | `npx` `-y @moonshot-ai/kimi-code@2.11.1 acp` | npx | — | [repo](https://github.com/MoonshotAI/kimi-code) |
| Cline | `cline` · 3.0.77 | `npx` `-y cline@3.0.77 --acp` | npx | — | [repo](https://github.com/cline/cline) |
| GLM Agent | `glm-acp-agent` · 1.21.1 | `npx` `-y glm-acp-agent@1.21.1` | npx | — | [repo](https://github.com/stefandevo/glm-acp-agent) |
| Factory Droid | `factory-droid` · 1.42.0 | `npx` `-y droid@1.42.0 exec --output-format acp-daemon` | npx | — | [site](https://factory.ai/product/cli) |
| Kilo | `kilo` · 7.8.32 | `npx` `-y @kilocode/cli@7.8.32 acp` | npx | — | [repo](https://github.com/Kilo-Org/kilocode) |
| goose | `goose` · 1.64.0 | `goose` `acp` | binary | — | [repo](https://github.com/block/goose) |
| Cursor | `cursor` · 2026.12.23 | `cursor-agent` `acp` | binary | — | [docs](https://cursor.com/docs/cli/acp) |
| Junie | `junie` · 4327.12.0 | `junie` `--acp=true` | binary | — | [repo](https://github.com/JetBrains/junie-acp-release) |

补充：

- `Factory Droid` 的 Registry 默认 env 为 `{"DROID_DISABLE_AUTO_UPDATE":"true","FACTORY_DROID_AUTO_UPDATE_ENABLED":"false"}`，建议原样带上。
- 未列出的 Agent 请看官方 Registry；不要猜命令。表中没有 `providerBinding` 的 Agent 只保证 ACP 启动命令，不提供第三方 Provider 映射。

## 4. 把 Provider 接上（按协议，不按品牌）

数据来源：`providers.json`。步骤：

1. 选一个 Provider 与接入点（`endpoint`）。
2. 看 `endpoint.protocol`、`endpoint.baseURL`、`endpoint.path`，以及有效鉴权 `endpoint.auth ?? provider.auth`。
3. 只有协议匹配下表的绑定，才按模板写；不匹配就**停下并说明**，不要硬转协议。
4. 模型 ID 不在注册表里：问用户或让用户从 Provider 官方文档选择，不要编造。

| 绑定 | 适用 Agent | 接受的 `endpoint.protocol` | 写到哪里 | 核心映射 |
|---|---|---|---|---|
| `claude-agent` | `claude-acp` | `anthropic-messages` | ACP `agent_servers[].env`（或 `~/.claude/settings.json` 的 `env`；不要写进会提交的 `.claude/settings.json`） | `ANTHROPIC_BASE_URL`、`ANTHROPIC_MODEL` + 凭证变量（见下） |
| `codex` | `codex-acp` | `openai-responses`（且 `path` 为 `/responses`） | `~/.codex/config.toml` + ACP `env` | `model`、`model_provider`、`[model_providers.<id>]` 的 `base_url` / `env_key` / `wire_api = "responses"` |
| `opencode` | `opencode` | `openai-chat`、`openai-responses`（`/responses`） | 项目 `opencode.json`（或 `~/.config/opencode/opencode.json`）+ ACP `env` | `provider.<id>.npm`、`options.baseURL`、`options.apiKey = "{env:ACP_PROVIDER_API_KEY}"` |
| `qwen-code` | `qwen-code` | `openai-chat`、`openai-responses`、`anthropic-messages` | `~/.qwen/settings.json` + ACP `env` | `modelProviders` 数组、`security.auth.selectedType`、`model.name` |
| `gemini-cli` | `gemini` | `gemini-native` | ACP `env` | `GEMINI_API_KEY`、`GEMINI_MODEL`、`GOOGLE_GEMINI_BASE_URL`（仅自定义网关） |

### 4.1 Claude Agent

Claude Code 会在 `ANTHROPIC_BASE_URL` 后面拼 `/v1/messages`（见[官方网关文档](https://code.claude.com/docs/en/llm-gateway-connect)）。

- `ANTHROPIC_BASE_URL` = `endpoint.baseURL`；如果 `endpoint.path` 以 `/messages` 开头且 `baseURL` 以 `/v1` 结尾，去掉末尾 `/v1`（例如 OpenRouter：`https://openrouter.ai/api/v1` → `https://openrouter.ai/api`；小米 MiMo Anthropic：`https://api.xiaomimimo.com/anthropic/v1` → `https://api.xiaomimimo.com/anthropic`）。
- 如果 `endpoint.path` 含查询串（例如 `moonshot-kimi` 的 `kimi-code` 接入面 `/messages?beta=true`），这个 env 绑定表达不了：**跳过并说明**。
- `ANTHROPIC_MODEL` = 模型 ID。
- 凭证（`endpoint.auth ?? provider.auth`）：
  - `scheme = bearer` → `ANTHROPIC_AUTH_TOKEN = <key>`
  - `scheme = api-key-header` 且 `headerName = x-api-key` → `ANTHROPIC_API_KEY = <key>`
  - `scheme = api-key-header` 且 `headerName` 是别的（如小米 MiMo 的 `api-key`）→ `ANTHROPIC_CUSTOM_HEADERS = "<headerName>: <key>"`，不要再设 `ANTHROPIC_API_KEY`
  - `scheme = none` → 不设 Key 变量
- 其它非鉴权头（例如 `anthropic-version`）由 Claude Code 自己发送；`extraHeaders` 里的 `{siteUrl}` / `{appName}` 占位符（如 OpenRouter）不要自己编值，问用户。

### 4.2 Codex

Codex 自定义 Provider 使用 `wire_api = "responses"`（见[官方配置参考](https://developers.openai.com/codex/config-reference)）。

- 只支持 `openai-responses` 且 `path` 为 `/responses` 的接入点；`perplexity` 的 `agent` 接入点 `path` 是 `/agent`，不支持。
- 内置 ID `openai`、`ollama`、`lmstudio` 不能作为自定义 Provider ID 复用；若用户选的 Provider 是这三个之一，停下并询问。
- `~/.codex/config.toml` 模板（把 `<...>` 替换为真实值）：

```toml
model = "<MODEL_ID>"
model_provider = "<provider.id>"

[model_providers.<provider.id>]
name = "<provider.name>"
base_url = "<endpoint.baseURL>"
env_key = "ACP_PROVIDER_API_KEY"
wire_api = "responses"
```

- 在 ACP 条目的 `env` 里传 `{"ACP_PROVIDER_API_KEY": "<YOUR_API_KEY>"}`。
- 示例（真实 `openai-responses` 端点，`vercel-ai-gateway`）：`base_url = "https://ai-gateway.vercel.sh/v1"`。

### 4.3 OpenCode

- 只支持 `openai-chat` 与 `openai-responses`（且 `path` 为 `/responses`）。
- `npm`：`openai-chat` → `@ai-sdk/openai-compatible`；`openai-responses` → `@ai-sdk/openai`。
- 项目 `opencode.json` 模板：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "model": "<provider.id>/<MODEL_ID>",
  "provider": {
    "<provider.id>": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "<provider.name>",
      "options": {
        "baseURL": "<endpoint.baseURL>",
        "apiKey": "{env:ACP_PROVIDER_API_KEY}"
      },
      "models": {
        "<MODEL_ID>": { "name": "<MODEL_ID>" }
      }
    }
  }
}
```

- 在 ACP 条目的 `env` 里传 `ACP_PROVIDER_API_KEY`。
- 若 `auth.extraHeaders` 有必需的头（例如 OpenRouter 的 `HTTP-Referer` / `X-Title`），先问用户真实值，再放进 `options.headers`；不要把 `{siteUrl}` 这种占位符原样写进去。

### 4.4 Qwen Code

- 支持 `openai-chat`、`openai-responses`、`anthropic-messages`；不覆盖 `gemini-native`。
- 当前 `~/.qwen/settings.json` 的形状是 `modelProviders.<openai|anthropic>` 直接对应**数组**（[官方文档](https://qwenlm.github.io/qwen-code-docs/en/users/configuration/model-providers/)）。
- `openai-chat` / `openai-responses` 模板：

```json
{
  "modelProviders": {
    "openai": [
      {
        "id": "<MODEL_ID>",
        "name": "<MODEL_ID>",
        "baseUrl": "<endpoint.baseURL>",
        "envKey": "ACP_PROVIDER_API_KEY"
      }
    ]
  },
  "security": { "auth": { "selectedType": "openai" } },
  "model": { "name": "<MODEL_ID>" }
}
```

  - 若接入点是 `openai-responses`：在该条目加 `"wireApi": "responses"`。
  - 若接入点是 `anthropic-messages`：把 `modelProviders` 的键和 `selectedType` 改为 `anthropic`；`baseUrl` 按 4.1 的 `/v1` 规则处理。
- `envKey` 只是变量名，凭据不写进 settings；在 ACP 条目的 `env` 里传 `{"ACP_PROVIDER_API_KEY": "<YOUR_API_KEY>"}`。

### 4.5 Gemini CLI

- 只支持 `gemini-native`（注册表中目前是 `google-gemini` 的 `default` 接入点）。
- 官方 Provider：只设 `GEMINI_API_KEY`、`GEMINI_MODEL`，不要设 Base URL。
- 自定义 `gemini-native` 网关：`GOOGLE_GEMINI_BASE_URL` 填网关根地址，去掉末尾 `/v1beta` / `/v1`（Gemini CLI 会自己拼版本路径）；同时设 `GEMINI_API_KEY`、`GEMINI_MODEL`。
- 不接受 `openai-chat` / `anthropic-messages` 等其它协议——那些请换用对应绑定的 Agent。

## 5. Agent 执行清单

1. **确认客户端**：Zed 还是 JetBrains AI Assistant？读取对应配置文件，备份副本。
2. **确认 Agent**：从第 3 节表格选一个或多个；直接用表中的 `command` + `args`。binary 型先检查 `command -v`，不在 `PATH` 就提示安装方式。
3. **是否需要第三方 Provider**：
   - 不需要：只写 `agent_servers` 条目即可。
   - 需要：从 `providers.json` 选 Provider + 接入点，按第 4 节匹配绑定；协议不匹配就停下说明；模型 ID 问用户。
4. **合并写入**：
   - Zed：`agent_servers.<显示名> = {"type": "custom", "command": ..., "args": [...], "env": {...}}`。
   - JetBrains：`agent_servers.<显示名> = {"command": ..., "args": [...], "env": {...}}`。
   - Codex / OpenCode / Qwen Code 的 Provider 配置文件按第 4 节模板写入或合并。
5. **自检**：
   - JSON / TOML 语法有效；
   - 原配置其它键未丢失；
   - `args` 与 `acp.json` 一致；
   - `baseURL` / 协议能在 `providers.json` 对应 Provider 的 `endpoints[]` 找到；
   - 没有真实 Key 被写入仓库文件。
6. **汇报**：列出改动文件、新增的 `agent_servers` 显示名、验证方式、回滚方式（恢复备份）。

## 6. 安全约束

- 真实 API Key **不要**写入仓库、Prompt、日志或截图。仓库文件只写 `<YOUR_API_KEY>` 占位符；真实值放 ACP `env`、用户级配置或已 gitignore 的本地文件。
- 修改前备份原配置；只合并 `agent_servers`，保留无关字段与其它 Agent。
- 不编造 ACP 命令、版本、Provider 端点、模型 ID 或协议兼容性；所有事实以 `acp.json`、`providers.json` 与列出的官方文档为准。
- 不把其它协议的 Provider 硬塞进不支持它的 Agent；没有匹配绑定就明确报告缺哪种协议。
- 需要联网安装 `npx` 包或下载 binary 时，先告诉用户将执行什么命令，不要静默安装。

## 7. 验证与排错

- **客户端不显示 Agent**：确认顶层键是 `agent_servers`；Zed 条目是否缺少 `"type": "custom"`；JetBrains 是否把文件放在 `~/.jetbrains/acp.json`。
- **Agent 启动即退出**：手动执行 `command` + `args` 看报错；`npx` 型确认 Node/npm 可用；binary 型确认在 `PATH`。
- **401 / 403**：核对绑定里的凭证变量（Claude Agent 的 `ANTHROPIC_AUTH_TOKEN` 与 `ANTHROPIC_API_KEY` 不同头；自定义头用 `ANTHROPIC_CUSTOM_HEADERS`）。
- **404 / 协议错误**：核对 `endpoint.protocol` 与绑定是否匹配、Base URL 是否多写/少写 `/v1`、路径是否带查询串。
- **回滚**：恢复第 1 步的备份文件；Codex / OpenCode / Qwen Code 同时恢复各自的 Provider 配置文件。

## 8. 来源

- ACP 官方 Registry：<https://agentclientprotocol.com/get-started/registry>（JSON：<https://cdn.agentclientprotocol.com/registry/v1/latest/registry.json>，快照 2026-12-28）
- Zed external agents：<https://zed.dev/docs/ai/external-agents>
- JetBrains AI Assistant ACP：<https://www.jetbrains.com/help/ai-assistant/acp.html>
- Claude Code 网关配置：<https://code.claude.com/docs/en/llm-gateway-connect>；环境变量：<https://code.claude.com/docs/en/env-vars>
- Codex 配置参考：<https://developers.openai.com/codex/config-reference>；高级配置：<https://developers.openai.com/codex/config-advanced>
- OpenCode Providers：<https://opencode.ai/docs/providers/>
- Qwen Code Model Providers：<https://qwenlm.github.io/qwen-code-docs/en/users/configuration/model-providers/>
- Gemini CLI 配置：<https://geminicli.com/docs/reference/configuration/>

机器可读版本：[`acp.json`](https://lawson2019.github.io/llm-provider-kit/acp.json) · 可视化页：[`/acp/`](https://lawson2019.github.io/llm-provider-kit/acp/) · 返回 [README](https://github.com/lawson2019/llm-provider-kit#readme)