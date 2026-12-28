# llm-provider-kit

[English](README.en.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Français](README.fr.md)

一份以纯 JSON 提供、无运行时依赖的 **LLM Provider** 元数据注册表，MIT 协议。适合要给 AI 应用、编程助手或模型网关加上 Provider 配置界面的开发者：**108 个 Provider、142 个接入点**。

每个 Provider 条目收录自己的接入点、鉴权方式、表单字段与额度元信息，并按需标注风险标记。

## Demo

在线 Demo（English / 中文）：<https://lawson2019.github.io/llm-provider-kit/>

![Provider 配置界面](docs/preview.svg)

## 交给 AI 编程助手

把下面这段提示词贴给任意编程助手，即可为你的项目生成 Provider 配置界面，无需克隆仓库。

```text
你要为我的项目添加一个 LLM Provider 配置界面。不要克隆任何仓库，只从下面的公开地址取数。

1. 先读 manifest：它给出当前版本、条目计数与规范资源地址，作为基线（Pages 地址优先，raw.githubusercontent.com 为回退）：
   - https://lawson2019.github.io/llm-provider-kit/manifest.json

2. 读 Skill 指南，了解字段映射、鉴权头规则、接入点解析、密钥脱敏与请求预览规则：
   - https://lawson2019.github.io/llm-provider-kit/skills/llm-provider-kit/SKILL.md

3. 按 manifest 中列出的地址拉取注册表数据：
   - Provider 清单：https://lawson2019.github.io/llm-provider-kit/data/providers.json
   - 分层清单：https://lawson2019.github.io/llm-provider-kit/data/tiers.json
   - 结构定义：https://lawson2019.github.io/llm-provider-kit/schemas/provider.schema.json
   若 Pages 地址不可用，改用 https://raw.githubusercontent.com/lawson2019/llm-provider-kit/main/<相对路径>。

4. 判断我项目所使用的技术栈（React、Vue、Svelte、Vanilla JS 或静态 HTML），生成与之匹配的 Provider 配置界面。

5. 界面需包含：
   - 可搜索、可切换的 Provider 选择器。
   - 供应商范围三种模式：常用（Starter 分层）、全部、自定义勾选；自定义只使用 providers.json 中的 id。
   - 快速运行配置：Base URL、API Key、Model ID；有 probe.modelsUrl 时可拉取模型列表并选择，仍保留手动填写。
   - 自定义模型：可填 Model ID 与可选显示名；只在本机保存模型元信息，不保存 Key，保存后进入模型选择器。
   - Key / 密钥输入框不保存、不写入日志；仅在你点击“拉取模型列表”时发送给所选 Provider。
   - 可选 Provider 图标开关。
   - 按 Provider 选择接入点，仅使用注册表定义的端点与字段（协议、baseURL、路径、计费方式，以及该 Provider 自定义字段）；不要添加注册表未定义的套餐 / 区域选择器。
   - 依据注册表推导鉴权请求头，接入点级规则优先于 Provider 级。
   - 脱敏后的请求预览。
   - 通过 ?provider=<id> 直达深链，id 只能取自 providers.json。

6. 只渲染各条目自己定义的字段，不要编造 Provider、接入点、分层、字段或状态标签。完成前把 Provider 与接入点计数与 manifest 基线核对；若不一致，停下并报告差异，不要靠猜测补齐。
```

## ACP 配置（给编码 Agent 的链接）

要把 Zed、JetBrains AI Assistant、VS Code、TRAE、Cursor 等支持 ACP（Agent Client Protocol）的客户端配好，把这一条链接交给你的编码 Agent 即可：

<https://lawson2019.github.io/llm-provider-kit/acp.md>

它同时读取 [`acp.json`](https://lawson2019.github.io/llm-provider-kit/acp.json) 后，会从 **52 个 ACP Agent**（官方 Registry 46 个 + 厂商文档 5 个 + ZCode 社区桥接 1 个）与 **19 个 ACP 客户端**（Zed、JetBrains、VS Code、Neovim、Emacs、Obsidian、TRAE、Cursor、Windsurf 等）中选择并写入对应配置（`command` / `args` / `env`），并在需要时把 Claude Agent、Codex、OpenCode、Qwen Code、Gemini CLI 接到注册表里的第三方 Provider：

- [在线 Demo 的 ACP 模式](https://lawson2019.github.io/llm-provider-kit/?mode=acp)：页面顶部可在「Provider 配置 / ACP 配置」间切换，展示全部 Agent 与客户端图标、搜索、筛选、复制配置 JSON / AI 提示词。
- [ACP 说明页](https://lawson2019.github.io/llm-provider-kit/acp/)：可复制给 AI 的提示词、Agent 与客户端目录、绑定模板。
- [acp.md](https://lawson2019.github.io/llm-provider-kit/acp.md)：给 Agent 读的完整规则（2026-12-28 官方 ACP Registry 快照）。
- [acp.json](https://lawson2019.github.io/llm-provider-kit/acp.json)：机器可读目录（52 个 Agent、19 个客户端、5 种 Provider 绑定、客户端配置形态）。

> ACP 是客户端 ↔ 编码 Agent 的协议，不是 MCP。配置里的真实 API Key 不要写进仓库；仓库文件只用 `<YOUR_API_KEY>` 占位符。

## 能生成什么

> 说明：下面的完整能力指**按上方提示词由 AI 助手生成的界面**。仓库自带的 `scaffold` 模板是**最小表单**（Provider 搜索/选择、注册表字段、接入点切换、请求预览与 `?provider=` 深链），用于本地快速起手；三种范围切换、模型拉取、自定义模型与图标开关请让 AI 按提示词补全，或直接体验在线 Demo。

按提示词生成的界面支持五种技术栈——**React · Vue · Svelte · Vanilla JS · 静态 HTML**——包含：

- **快速运行配置**：Base URL、API Key、Model ID、拉取模型列表、自定义模型与图标开关。
- **分层**：Starter（12）、Mainstream（37）、Full（全部 108）。
- **鉴权请求头**：按注册表登记的鉴权方式携带凭证。
- **请求预览**：拼装后的 URL 与请求头，密钥脱敏。
- **深链**：通过 `?provider=` 直达指定 Provider。

## 链接

- [GitHub 仓库](https://github.com/lawson2019/llm-provider-kit)
- [manifest.json](https://lawson2019.github.io/llm-provider-kit/manifest.json)
- [llms.txt](https://lawson2019.github.io/llm-provider-kit/llms.txt)
- [ACP 配置](https://lawson2019.github.io/llm-provider-kit/acp/)
- [acp.md](https://lawson2019.github.io/llm-provider-kit/acp.md)
- [acp.json](https://lawson2019.github.io/llm-provider-kit/acp.json)
- [providers.json](https://raw.githubusercontent.com/lawson2019/llm-provider-kit/main/data/providers.json)
- [tiers.json](https://raw.githubusercontent.com/lawson2019/llm-provider-kit/main/data/tiers.json)
- [provider.schema.json](https://lawson2019.github.io/llm-provider-kit/schemas/provider.schema.json)
- [SKILL.md](https://raw.githubusercontent.com/lawson2019/llm-provider-kit/main/skills/llm-provider-kit/SKILL.md)
- [Skill 目录](skills/llm-provider-kit)
- [安装与使用](docs/install.md)
- [贡献指南](docs/contributing.md)
- [许可证](LICENSE)

## 许可证

MIT。第三方图标许可与品牌商标归属见 [NOTICE](NOTICE)。
