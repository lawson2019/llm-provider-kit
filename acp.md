# ACP 配置指南（Agent Client Protocol）

> 给编码 Agent 的入口：读完本页，用 [`acp.json`](https://lawson2019.github.io/llm-provider-kit/acp.json) 与 [`providers.json`](https://lawson2019.github.io/llm-provider-kit/data/providers.json) 为当前项目生成可用的 ACP 配置。当前目录：**52 个 ACP Agent / 19 个 ACP 客户端**（官方 Registry 46 + 厂商文档 5 + 社区桥接 1）。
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
- 先问我用哪个 ACP 客户端（从 acp.json 的 clients 里选：Zed、JetBrains AI Assistant、VS Code、Neovim、Emacs、Obsidian、Sublime Text、Qt Creator、TRAE、Cursor、Windsurf、AionUi、DeepChat、acpx 等），以及要启用哪些 ACP Agent（从 acp.json 的 agents 里选，含官方 Registry 及 TRAE CLI、ZCode、OpenHands 等）。
- 如果我要用第三方 Provider，让我从 providers.json 里选 Provider、接入点和模型；模型 ID 我不知道就先问我，不要编。
- 严格使用 acp.md / acp.json 里的 command、args、env 映射、客户端配置位置和 providerBindings；不要自造命令、版本、端点或兼容性。
- 修改前备份我的客户端配置，只合并 agent_servers 条目（或该客户端等价的配置），保留其它键与已有 Agent。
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

> 不只用 Zed / JetBrains：`acp.json` 的 `clients` 字段还收录了 VS Code、Neovim、Emacs、Obsidian、Sublime Text、Qt Creator、TRAE、Cursor、Windsurf、AionUi、Anycode、DeepChat、acpx、ACP UI、Codeg、Agent Canvas、Toad 等 19 个客户端的接入方式，见第 3.1 节。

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

## 3. 选一个 ACP Agent 或客户端

### 3.0 ACP Agent 目录（52 个）

数据来自官方 ACP Registry 快照（2026-12-28，[registry.json](https://cdn.agentclientprotocol.com/registry/v1/latest/registry.json)）以及厂商官方文档 / 社区桥接项目；社区条目已在表中标注。`npx` / `uvx` / `npm` / `pip` 型按对应命令安装或直接写进 `agent_servers`；`binary` 型需要先按来源文档安装并确保命令在 `PATH` 中；`manual` 型按其官方文档安装。

| Agent（显示名） | ACP ID / 版本 | 启动命令（`command` + `args`） | 安装 | 第三方 Provider 绑定 | 来源 |
|---|---|---|---|---|---|
| Claude Agent | `claude-acp` · 0.120.1<br><sub>Registry</sub> | `npx` `-y` `@agentclientprotocol/claude-agent-acp@0.120.1` | npx | `claude-agent` | [repo](https://github.com/agentclientprotocol/claude-agent-acp) |
| Codex | `codex-acp` · 2.18.0<br><sub>Registry</sub> | `npx` `-y` `@agentclientprotocol/codex-acp@2.18.0` | npx | `codex` | [repo](https://github.com/agentclientprotocol/codex-acp) |
| TRAE CLI | `trae-cli`<br><sub>厂商文档</sub> | `traecli` `acp` `serve` | binary | — | [docs](https://docs.trae.cn/cli_agent-client-protocol) |
| ZCode | `zcode` · 0.120.1<br><sub>社区桥接</sub> | `zcode-acp-server` | npm | — | [repo](https://github.com/william0wang/zcode-acp) |
| Cursor | `cursor` · 2026.12.23<br><sub>Registry</sub> | `cursor-agent` `acp` | binary | — | [docs](https://cursor.com/docs/cli/acp) |
| Gemini CLI | `gemini` · 0.74.1<br><sub>Registry</sub> | `npx` `-y` `@google/gemini-cli@0.74.1` `--acp` | npx | `gemini-cli` | [repo](https://github.com/google-gemini/gemini-cli) |
| Qwen Code | `qwen-code` · 0.33.1<br><sub>Registry</sub> | `npx` `-y` `@qwen-code/qwen-code@0.33.1` `--acp` | npx | `qwen-code` | [repo](https://github.com/QwenLM/qwen-code) |
| OpenCode | `opencode` · 2.6.7<br><sub>Registry</sub> | `opencode` `acp` | binary | `opencode` | [repo](https://github.com/anomalyco/opencode) |
| OpenHands | `openhands` · 1.16.0<br><sub>厂商文档</sub> | `openhands` `acp` | pip | — | [repo](https://github.com/All-Hands-AI/OpenHands) |
| GitHub Copilot | `github-copilot-cli` · 1.0.129<br><sub>Registry</sub> | `npx` `-y` `@github/copilot@1.0.129` `--acp` | npx | — | [repo](https://github.com/github/copilot-cli) |
| Codebuddy Code | `codebuddy-code` · 2.192.0<br><sub>Registry</sub> | `npx` `-y` `@tencent-ai/codebuddy-code@2.192.0` `--acp` | npx | — | [docs](https://www.codebuddy.cn/cli/) |
| Kimi Code | `kimi-code` · 2.11.1<br><sub>Registry</sub> | `npx` `-y` `@moonshot-ai/kimi-code@2.11.1` `acp` | npx | — | [repo](https://github.com/MoonshotAI/kimi-code) |
| Amp | `amp-acp` · 0.14.0<br><sub>Registry</sub> | `amp-acp` | binary | — | [repo](https://github.com/tao12345666333/amp-acp) |
| Google Antigravity | `antigravity-acp` · 1.6.2<br><sub>Registry</sub> | `antigravity` `acp` `--process-per-session` | binary | — | [docs](https://antigravity.google/docs/ide/extensions) |
| Auggie CLI | `auggie` · 1.3.1<br><sub>Registry</sub> | `npx` `-y` `@augmentcode/auggie@1.3.1` `--acp` | npx | — | [repo](https://github.com/augmentcode/auggie) |
| Autohand Code | `autohand` · 0.9.16<br><sub>Registry</sub> | `autohand` `--acp` | binary | — | [repo](https://github.com/autohandai/code-cli) |
| Bob | `bob` · 2.2.0<br><sub>Registry</sub> | `npx` `-y` `@ibm/bob@2.2.0` `acp` | npx | — | [docs](https://bob.ibm.com) |
| Cline | `cline` · 3.0.77<br><sub>Registry</sub> | `npx` `-y` `cline@3.0.77` `--acp` | npx | — | [repo](https://github.com/cline/cline) |
| Cortex Code | `cortex-code` · 1.0.73<br><sub>Registry</sub> | `cortex` `acp` `serve` | binary | — | [docs](https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code) |
| Corust Agent | `corust-agent` · 0.6.0<br><sub>Registry</sub> | `corust-agent-acp` | binary | — | [repo](https://github.com/Corust-ai/corust-agent-release) |
| crow-cli | `crow-cli` · 0.1.56<br><sub>Registry</sub> | `crow-cli` `acp` | binary | — | [repo](https://github.com/crow-cli/crow-cli) |
| DeepAgents | `deepagents` · 0.1.7<br><sub>Registry</sub> | `npx` `-y` `deepagents-acp@0.1.7` | npx | — | [repo](https://github.com/langchain-ai/deepagentsjs) |
| Devin | `devin` · 3000.18.13<br><sub>Registry</sub> | `devin` `acp` | binary | — | [repo](https://github.com/CognitionAI/devin-cli) |
| DimCode | `dimcode` · 0.5.50<br><sub>Registry</sub> | `npx` `-y` `dimcode@0.5.50` `acp` | npx | — | [docs](https://dimagent.cn/) |
| Dirac | `dirac` · 0.6.9<br><sub>Registry</sub> | `npx` `-y` `dirac-cli@0.6.9` `--acp` | npx | — | [repo](https://github.com/dirac-run/dirac) |
| Factory Droid | `factory-droid` · 1.42.0<br><sub>Registry</sub> | `npx` `-y` `droid@1.42.0` `exec` `--output-format` `acp-daemon` | npx | — | [docs](https://factory.ai/product/cli) |
| fast-agent | `fast-agent` · 0.10.66<br><sub>Registry</sub> | `uvx` `fast-agent-acp==0.10.66` `-x` | uvx | — | [repo](https://github.com/evalstate/fast-agent) |
| GitLab Duo | `gitlab-duo` · 10.11.0<br><sub>Registry</sub> | `duo` `acp` | binary | — | [docs](https://gitlab.com/gitlab-org/editor-extensions/gitlab-lsp) |
| GLM Agent | `glm-acp-agent` · 1.21.1<br><sub>Registry</sub> | `npx` `-y` `glm-acp-agent@1.21.1` | npx | — | [repo](https://github.com/stefandevo/glm-acp-agent) |
| goose | `goose` · 1.64.0<br><sub>Registry</sub> | `goose` `acp` | binary | — | [repo](https://github.com/block/goose) |
| Grok Build | `grok-build` · 1.0.122<br><sub>Registry</sub> | `npx` `-y` `@xai-official/grok@1.0.122` `agent` `stdio` | npx | — | [docs](https://x.ai/cli) |
| Harn | `harn` · 0.10.205<br><sub>Registry</sub> | `harn` `serve` `acp` | binary | — | [repo](https://github.com/burin-labs/harn) |
| Junie | `junie` · 4327.12.0<br><sub>Registry</sub> | `junie` `--acp=true` | binary | — | [repo](https://github.com/JetBrains/junie-acp-release) |
| Kilo | `kilo` · 7.8.32<br><sub>Registry</sub> | `npx` `-y` `@kilocode/cli@7.8.32` `acp` | npx | — | [repo](https://github.com/Kilo-Org/kilocode) |
| Kimchi | `kimchi` · 1.70.1<br><sub>Registry</sub> | `kimchi` `--mode` `acp` | binary | — | [repo](https://github.com/getkimchi/kimchi) |
| Kimi CLI (Legacy)（旧版） | `kimi` · 1.52.0<br><sub>Registry</sub> | `kimi` `acp` | binary | — | [repo](https://github.com/MoonshotAI/kimi-cli) |
| Kiro CLI | `kiro` · 3.14.0<br><sub>Registry</sub> | `kiro-cli` `acp` | binary | — | [repo](https://github.com/kirodotdev/Kiro) |
| MiniMax Code | `minimax-code` · 0.9.2<br><sub>Registry</sub> | `npx` `-y` `@minimax-ai/code-acp@0.9.2` `acp` | npx | — | [docs](https://agent.minimax.io) |
| Minion Code | `minion-code` · 0.1.44<br><sub>Registry</sub> | `uvx` `minion-code@0.1.44` `acp` | uvx | — | [repo](https://github.com/femto/minion-code) |
| Mistral Vibe | `mistral-vibe` · 3.2.8<br><sub>Registry</sub> | `vibe-acp` | binary | — | [repo](https://github.com/mistralai/mistral-vibe) |
| Muse Code | `muse-code` · 1.5.5<br><sub>Registry</sub> | `muse` `acp` | binary | — | [docs](https://dev.meta.ai/docs/muse-code) |
| Nova | `nova` · 1.1.71<br><sub>Registry</sub> | `npx` `-y` `@compass-ai/nova@1.1.71` `acp` | npx | — | [repo](https://github.com/Compass-Agentic-Platform/nova) |
| OpenCode (legacy ID)（旧版） | `opencode-v2` · 2.6.7<br><sub>Registry</sub> | `opencode` `acp` | binary | — | [repo](https://github.com/anomalyco/opencode) |
| pi ACP | `pi-acp` · 0.0.36<br><sub>Registry</sub> | `npx` `-y` `pi-acp@0.0.36` | npx | — | [repo](https://github.com/svkozak/pi-acp) |
| Poolside | `poolside` · 1.0.16<br><sub>Registry</sub> | `pool` `acp` | binary | — | [repo](https://github.com/poolsideai/pool) |
| Qoder CLI | `qoder` · 1.2.6<br><sub>Registry</sub> | `npx` `-y` `@qoder-ai/qodercli@1.2.6` `--acp` | npx | — | [docs](https://qoder.com) |
| siGit Code | `sigit` · 1.7.13<br><sub>Registry</sub> | `npx` `-y` `@smbcloud/sigit@1.7.13` | npx | — | [repo](https://github.com/getsigit/sigit) |
| Stakpak | `stakpak` · 0.3.88<br><sub>Registry</sub> | `stakpak` `acp` | binary | — | [repo](https://github.com/stakpak/agent) |
| VT Code | `vtcode` · 0.96.14<br><sub>Registry</sub> | `vtcode` `acp` | binary | — | [repo](https://github.com/vinhnx/VTCode) |
| Blackbox AI | `blackbox-ai`<br><sub>厂商文档</sub> | `blackbox` `--experimental-acp` | manual | — | [docs](https://zed.dev/acp/agent/blackbox-ai) |
| Docker Agent (cagent) | `docker-agent`<br><sub>厂商文档</sub> | `cagent` `acp` `./your-agent.yaml` | binary | — | [docs](https://docker.github.io/docker-agent/features/acp/) |
| AgentPool | `agentpool`<br><sub>厂商文档</sub> | `uvx` `--python` `3.13` `agentpool@latest` `serve-acp` `agents.yml` | uvx | — | [repo](https://github.com/phil65/agentpool) |

补充：

- 官方 Registry 共 46 个 Agent；另外收录 5 个厂商文档条目（TRAE CLI、OpenHands、Blackbox AI、Docker Agent、AgentPool）与 1 个社区桥接条目（ZCode）。
- `TRAE CLI` 来自 TRAE 官方 CLI 文档：`traecli acp serve`；`ZCode` 使用社区桥接 `zcode-acp-server`（非智谱官方内置），需要本机已安装并登录 ZCode。
- 带 `legacy` 标记的是兼容 / 旧版 ID（`opencode-v2`、`kimi`），新项目请优先选同系列的新 ID。
- 完整字段（含 `env`、`installCommand`、`installNote`、`notes`、`icon`、`descriptionZh`）以 `acp.json` 为准；不要猜命令。

### 3.1 ACP 客户端目录（19 个）

| 客户端 | ID / 类型 | 启用方式 | 文档 |
|---|---|---|---|
| Zed | `zed`<br><sub>IDE · 内置</sub> | 内置 ACP。在 Agent Panel 中从 Registry 添加 Agent，或编辑 ~/.config/zed/settings.json（或项目 .zed/settings.json）的 agent_servers；自定义条目必须带 "type": "custom"。 | [docs](https://zed.dev/docs/ai/external-agents) |
| JetBrains AI Assistant | `jetbrains`<br><sub>IDE · 内置</sub> | 内置 ACP。在 AI Assistant 设置中启用 ACP，或写入 ~/.jetbrains/acp.json 的 agent_servers；条目写 command / args / env，不加 type。 | [docs](https://www.jetbrains.com/help/ai-assistant/acp.html) |
| Visual Studio Code | `vscode`<br><sub>编辑器 · 扩展</sub> | 安装 ACP Client（formulahendry/vscode-acp）或 ACP Pro 等扩展，在扩展设置中添加 Agent 启动命令；具体字段以扩展页面说明为准。 | [docs](https://github.com/formulahendry/vscode-acp) |
| Neovim | `neovim`<br><sub>编辑器 · 插件</sub> | 选择 ACP 插件（CodeCompanion / avante.nvim / agentic.nvim / hermes.nvim），在插件配置里指定 Agent 的 command 与 args。 | [docs](https://agentclientprotocol.com/get-started/clients) |
| Emacs | `emacs`<br><sub>编辑器 · 插件</sub> | 安装 agent-shell.el 或 emagent，在配置中指定 Agent 命令并启动会话。 | [docs](https://agentclientprotocol.com/get-started/clients) |
| Obsidian | `obsidian`<br><sub>桌面应用 · 插件</sub> | 在 Obsidian 社区插件市场安装 Agent Client / Agent Console / Copilot for Obsidian 等插件，在插件设置里连接 ACP Agent。 | [docs](https://agentclientprotocol.com/get-started/clients) |
| Sublime Text | `sublime`<br><sub>编辑器 · 插件</sub> | 通过 Package Control 安装 Sublime ACP 插件，在命令面板或设置中启动 ACP Agent。 | [docs](https://agentclientprotocol.com/get-started/clients) |
| Qt Creator | `qtcreator`<br><sub>IDE · 插件</sub> | 安装 Qt Creator 的 ACP Client Plugin，在插件设置里添加 Agent 命令。 | [docs](https://agentclientprotocol.com/get-started/clients) |
| TRAE | `trae`<br><sub>IDE · 扩展</sub> | 从 Open VSX 安装 ACP Pro 扩展，在扩展设置中添加 ACP Agent 的启动命令。 | [docs](https://open-vsx.org/extension/duclvz/acp-pro) |
| Cursor | `cursor`<br><sub>IDE · 扩展</sub> | 从 Open VSX 安装 ACP Pro 扩展，在扩展设置中添加 Agent 命令；或直接使用 Cursor CLI（cursor-agent acp）。 | [docs](https://open-vsx.org/extension/duclvz/acp-pro) |
| Windsurf | `windsurf`<br><sub>IDE · 扩展</sub> | 从 Open VSX 安装 ACP Pro 扩展，在扩展设置中添加 Agent 命令。 | [docs](https://open-vsx.org/extension/duclvz/acp-pro) |
| AionUi | `aionui`<br><sub>桌面应用 · 内置</sub> | 安装 AionUi 后直接使用内置的 ACP Agent 会话；具体配置以项目 README 为准。 | [docs](https://github.com/iOfficeAI/AionUi) |
| Anycode | `anycode`<br><sub>Web · 内置</sub> | 启动 Anycode 后在内置 Agent 会话里选择并连接 ACP Agent；以项目 README 为准。 | [docs](https://github.com/anycode-ade/anycode) |
| DeepChat | `deepchat`<br><sub>桌面应用 · 内置</sub> | 安装 DeepChat 后在 Agent 设置里添加 ACP Agent；以项目 README 为准。 | [docs](https://github.com/ThinkInAIXYZ/deepchat) |
| acpx | `acpx`<br><sub>终端 · CLI</sub> | 安装 @openclaw/acpx 后使用 acpx 命令连接 ACP Agent；具体用法见项目 README。 | [docs](https://github.com/openclaw/acpx) |
| ACP UI | `acp-ui`<br><sub>桌面应用 · 内置</sub> | 安装 ACP UI 后在设置中添加 Agent 命令；具体以项目 README 为准。 | [docs](https://github.com/formulahendry/acp-ui) |
| Codeg | `codeg`<br><sub>桌面应用 · 内置</sub> | 安装 Codeg 后添加 ACP Agent 并开启会话；具体以项目 README 为准。 | [docs](https://github.com/xintaofei/codeg) |
| Agent Canvas | `agent-canvas`<br><sub>Web · 内置</sub> | 启动 Agent Canvas 后添加并启动 ACP Agent；具体以项目 README 为准。 | [docs](https://github.com/tianyurx/agent-canvas) |
| Toad | `toad`<br><sub>终端 · CLI</sub> | 安装 Toad 后在终端中启动，通过 Agent 商店或配置连接 ACP Agent；具体以官网文档为准。 | [docs](https://www.batrachian.ai/) |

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

1. **确认客户端**：从第 3.1 节或 `acp.json` 的 `clients` 里选客户端（Zed / JetBrains / VS Code / TRAE / Cursor / Windsurf 等），读取对应配置，先备份副本。
2. **确认 Agent**：从第 3.0 节表格或 `acp.json` 的 `agents` 里选一个或多个；直接用表中的 `command` + `args`。`binary` 型先检查 `command -v`，`npm` / `pip` / `uvx` 型按 `installCommand` 安装，不在 `PATH` 就提示安装方式。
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
- ACP 官方 Clients 列表：<https://agentclientprotocol.com/get-started/clients>
- Zed ACP 目录：<https://zed.dev/acp>
- TRAE CLI ACP 文档：<https://docs.trae.cn/cli_agent-client-protocol>
- ZCode 社区桥接：<https://github.com/william0wang/zcode-acp>
- OpenHands：<https://github.com/All-Hands-AI/OpenHands>；CLI/IDE 文档：<https://docs.openhands.dev/openhands/usage/cli/ide/overview.md>
- Docker Agent ACP：<https://docker.github.io/docker-agent/features/acp/>
- AgentPool：<https://github.com/phil65/agentpool>

机器可读版本：[`acp.json`](https://lawson2019.github.io/llm-provider-kit/acp.json) · 可视化页：[`/acp/`](https://lawson2019.github.io/llm-provider-kit/acp/) · 返回 [README](https://github.com/lawson2019/llm-provider-kit#readme)