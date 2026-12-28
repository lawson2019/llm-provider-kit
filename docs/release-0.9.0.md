# Release Notes — llm-provider-kit 0.9.0（ACP 目录扩充 + Demo 双模式）

> 发布日期：2026-12-28 ｜ 仓库：[`lawson2019/llm-provider-kit`](https://github.com/lawson2019/llm-provider-kit) ｜ 许可证：MIT
> 在线 Demo：<https://lawson2019.github.io/llm-provider-kit/> ｜ ACP 模式：<https://lawson2019.github.io/llm-provider-kit/?mode=acp>

## 本版重点

**Demo 顶部现在可以在「Provider 配置」和「ACP 配置」之间切换；ACP 模式沿用 Provider 的列表 + 详情交互，并扩充到 52 个 ACP Agent / 19 个 ACP 客户端。**

- **Demo 双模式**：顶部 `Provider 配置 / ACP 配置` 切换；ACP 模式有图标、搜索、来源 / 分类筛选、徽章、详情面板、复制配置 JSON、复制 AI 提示词、绑定 Provider 模板与客户端详情；URL 支持 `?mode=acp&acp=<id>&acpScope=agent|client`。
- **ACP Agent 52 个**：官方 ACP Registry 2026-12-28 全部 46 个 + 5 个厂商文档条目（TRAE CLI、OpenHands、Blackbox AI、Docker Agent、AgentPool）+ 1 个社区桥接条目（ZCode，`zcode-acp-server`，明确标注非官方内置）。特色条目优先排序：Claude Agent、Codex、TRAE CLI、ZCode、Cursor、Gemini、Qwen Code、OpenCode、OpenHands、GitHub Copilot CLI、CodeBuddy、Kimi Code 等。
- **ACP 客户端 19 个**：Zed、JetBrains、VS Code、Neovim、Emacs、Obsidian、Sublime Text、Qt Creator、TRAE、Cursor、Windsurf、AionUi、Anycode、DeepChat、acpx、ACP UI、Codeg、Agent Canvas、Toad；每条含分类（IDE / 编辑器 / 桌面应用 / 终端 / Web）、集成方式（内置 / 扩展 / 插件 / CLI）、配置路径与启用说明。
- **图标**：66 个真实图标（51 个 Agent + 15 个客户端）内嵌到 Demo 与 `/acp/` 单文件，5 个无外链图的条目使用字母 monogram；构建脚本 `scripts/acp-icons.mjs` 统一处理。
- **文档与入口**：`acp.md` / `acp.json` / `/acp/` 同步到 52 Agent / 19 客户端；`manifest.json` 新增 `counts.acp` 与 `resources.acpMode`；`llms.txt`、`SKILL.md`、README、`NOTICE` 更新。

## 数据与快照

| 项 | 值 |
|---|---|
| 版本 | `0.9.0`（与 `package.json`、`manifest.json` 一致） |
| ACP Registry 快照 | 2026-12-28（<https://cdn.agentclientprotocol.com/registry/v1/latest/registry.json>） |
| ACP Agent 条目 | 52 个（Registry 46 + 厂商文档 5 + 社区桥接 1；5 个带 Provider 绑定） |
| ACP 客户端条目 | 19 个 |
| Provider 注册表 | 108 个 Provider / 142 个接入点（未变） |
| 运行时要求 | Node.js ≥ 18（仅构建 / 校验脚本需要；读取 `acp.md` / `acp.json` 无运行时要求） |

## 公开链接

| 资源 | URL |
|---|---|
| 在线 Demo | <https://lawson2019.github.io/llm-provider-kit/> |
| Demo ACP 模式 | <https://lawson2019.github.io/llm-provider-kit/?mode=acp> |
| ACP 说明页 | <https://lawson2019.github.io/llm-provider-kit/acp/> |
| ACP 指南（给 Agent） | <https://lawson2019.github.io/llm-provider-kit/acp.md> |
| ACP 机器可读目录 | <https://lawson2019.github.io/llm-provider-kit/acp.json> |
| Provider 注册表 | <https://lawson2019.github.io/llm-provider-kit/data/providers.json> |

## 验证

```bash
node bin/cli.mjs validate
npm test
npm run test:demo
npm run test:scaffold
npm run build:demo
npm run build:acp
npm run test:acp
npm pack --dry-run
```

## 已知边界

- ACP Registry 与各厂商文档会变化；`acp.json` 是 2026-12-28 快照，升级前请复查官方来源。
- TRAE CLI、OpenHands、Blackbox AI、Docker Agent、AgentPool 的命令来自各自官方文档，版本不固定（`version: null`）；ZCode 依赖社区桥接 `zcode-acp-server`，需本机安装并登录 ZCode 且 Node ≥ 22，不是智谱官方内置 ACP。
- 只为 5 个 Agent 提供第三方 Provider 绑定（Claude Agent、Codex、OpenCode、Qwen Code、Gemini CLI）；其余 Agent 只保证 ACP 启动命令。
- `binary` / `manual` 型条目需要先按官方文档安装并确保命令在 `PATH`；`uvx` / `npm` / `pip` 型按 `installCommand` 安装。
- 图标来自各项目公开资源，已补充 `NOTICE` 署名说明；如权利人要求可下架或替换。
- 真实 API Key 不应写入仓库；`acp.md` / `acp.json` / Demo / `/acp/` 中只使用占位符，Demo 提示词构建会过滤 secret 字段。
