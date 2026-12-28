# Changelog

## 0.9.0

### Added（2026-12-28 ACP 目录扩充 + Demo 双模式）

- **Demo 内 Provider ↔ ACP 切换**：同一页面顶部新增模式切换；ACP 模式沿用 Provider 的列表 + 详情交互，显示真实图标 / monogram（66 个图标内嵌 + 5 个字母 fallback）、搜索、按来源（官方 Registry / 厂商文档 / 社区桥接）与客户端分类筛选、徽章、Zed / JetBrains 目标切换、复制配置 JSON、复制 AI 提示词、绑定 Provider 模板与客户端详情；URL 支持 `?mode=acp&acp=<id>&acpScope=agent|client`。
- **ACP Agent 目录扩至 52 个**：完整纳入官方 ACP Registry 2026-12-28 的 46 个 Agent，并补充 5 个厂商文档条目（TRAE CLI、OpenHands、Blackbox AI、Docker Agent、AgentPool）与 1 个社区桥接条目（ZCode，使用 `zcode-acp-server`，非官方内置）。`install` 类型扩展为 `npx` / `uvx` / `npm` / `pip` / `binary` / `manual`，非 Registry 条目的 `version` 可为空并在详情注明来源。
- **ACP 客户端目录（19 个）**：新增 `clients[]`（Zed、JetBrains、VS Code、Neovim、Emacs、Obsidian、Sublime Text、Qt Creator、TRAE、Cursor、Windsurf、AionUi、Anycode、DeepChat、acpx、ACP UI、Codeg、Agent Canvas、Toad），含分类、集成方式、配置路径、启用说明与文档链接；独立 `/acp/` 页同步展示客户端卡片。
- **图标资源**：`assets/acp-icons/agents/`（51 个文件）与 `assets/acp-icons/clients/`（15 个文件）；新增 `scripts/acp-icons.mjs` 在构建时把图标内嵌为 data URI，`acp.json` 新增 `iconBase`、`catalog` 统计。
- **指南与校验**：`acp.md` 重写 Agent 表（52 行）、新增客户端表（19 行）与来源；`scripts/test-acp.mjs` 校验目录计数、图标文件存在、安装类型、客户端分类 / 集成方式、指南与 Demo 同步。

### Changed

- 版本 `0.8.0` → `0.9.0`；`manifest.json` 新增 `counts.acp` 与 `resources.acpMode`，更新 `acpPrompt` 与说明；`llms.txt`、`SKILL.md`、README、`docs/install.md`、`docs/integration.md`、`docs/platforms.md` 同步。
- `build-demo.mjs` 把完整 ACP 数据（含内嵌图标）注入 Demo 单文件；`build-acp.mjs` 复用同一图标内嵌模块。


## 0.8.0

### Added（2026-12-28 ACP 配置）

- **ACP 配置目录（Agent Client Protocol）**：新增 `acp.md`（给编码 Agent 读的配置指南 + 可直接复制的提示词）、`acp.json`（机器可读：15 个 ACP Agent、5 种 Provider 绑定、Zed / JetBrains `agent_servers` 形态、安全规则）与 `/acp/` 静态说明页（可复制入口链接、提示词、Agent 命令与绑定模板）。
- **客户端形态**：Zed `~/.config/zed/settings.json`（或项目 `.zed/settings.json`）的自定义条目带 `"type": "custom"`；JetBrains AI Assistant `~/.jetbrains/acp.json` 不带 `type`；两者统一使用顶层 `agent_servers`。
- **Agent 目录**：15 个条目取自官方 ACP Registry 2026-12-28 快照（`claude-acp`、`codex-acp`、`gemini`、`qwen-code`、`opencode`、`github-copilot-cli`、`codebuddy-code`、`kimi-code`、`cline`、`glm-acp-agent`、`factory-droid`、`kilo`、`goose`、`cursor`、`junie`）；`npx` 包固定到快照版本，`binary` 型标注需按官方文档安装。
- **Provider 绑定（按协议，不按品牌）**：Claude Agent → `anthropic-messages`（`ANTHROPIC_BASE_URL` / `ANTHROPIC_MODEL` / `ANTHROPIC_AUTH_TOKEN` / `ANTHROPIC_API_KEY` / `ANTHROPIC_CUSTOM_HEADERS`）；Codex → `openai-responses`（`~/.codex/config.toml` 的 `wire_api = "responses"`）；OpenCode → `openai-chat` / `openai-responses`（`opencode.json`）；Qwen Code → `openai-chat` / `openai-responses` / `anthropic-messages`（`~/.qwen/settings.json` 的数组形 `modelProviders`）；Gemini CLI → `gemini-native`（`GEMINI_API_KEY` / `GEMINI_MODEL` / 自定义网关 `GOOGLE_GEMINI_BASE_URL`）。
- **入口接入**：`manifest.json` 新增 `resources.acp` / `resources.acpGuide` / `resources.acpData`、对应 raw 回退与 `acpPrompt`；`llms.txt`、`SKILL.md`（第 7 节）、README（6 语言链接）与 Demo 介绍区新增 ACP 入口；`acp` 同时加入 npm `files`。
- **构建与校验**：新增 `scripts/build-acp.mjs`（`acp/template.html` + `acp.json` → `acp/index.html`）与 `scripts/test-acp.mjs`（校验 Agent / 绑定 / 示例接入点与 `providers.json` 一致、指南与页面同步、无真实 Key 形态）；`npm run test:all` 纳入 `test:acp`；`pages.yml` 发布 `/acp/`、`/acp.md`、`/acp.json`；`validate.yml` 校验 `acp/index.html` 与提交版本一致。

### Changed

- 版本 `0.7.0` → `0.8.0`；`manifest.json` 与 `acp.json` 更新日期为 `2026-12-28`。
- `docs/install.md`、`docs/integration.md`、`docs/platforms.md` 的当前版本说明同步到 `0.8.0`。

## 0.7.0

### Fixed（2026-12-22 独立评审修复）

- **数据契约**：删除 27 条 Provider 上 Schema 不允许的遗留 `formFields`；`validateAll()` 现在按 `schemas/provider.schema.json` 做严格校验（未知字段会报错，不再静默通过）。
- **SGLang**：可选 `apiKey` 改为 `password` 且标记 `secret: true`，`auth` 对齐 vLLM（`api-key` / `bearer`）。
- **Anthropic**：`probe.modelsUrl` 修正为 `/v1/models`；为 6 个 `anthropic-messages` 接入面补齐 `anthropic-version: 2023-06-01`。
- **Demo 安全**：复制 AI 提示词同时按 `secret`、`password` 类型与键名正则过滤（含 `accessKeyId`、`sessionToken`），测试覆盖全部 108 条 Provider。
- **Demo 视觉与交互**：修复深色主题未选中分段按钮 1:1 对比度；浅色强调色与次级灰提升到 WCAG AA；`theme-color` 随主题切换；支持 `prefers-reduced-motion`；表单控件补 `label for`；自定义 Provider 弹窗增加焦点圈定、Esc 关闭与焦点归还；空搜索结果不再显示上一个 Provider。
- **Demo 模型拉取**：失败提示按鉴权失败、404、其他 HTTP 状态、网络/CORS、非 JSON、空列表、超时分别说明。
- **图标许可**：新增 `NOTICE`（Lobe Icons MIT 全文与品牌商标声明），清理 `icon-embeds.json` 中多余的 `codestral`，Demo 页脚与图标说明补署名。
- **脚手架**：HTML 内联 JSON 转义 `<`；README、SKILL、llms.txt 如实标注 `scaffold` 只是最小表单，完整运行时面板由 AI 按提示词生成。
- **发布卫生**：`package.json` 的 `files` 补 `manifest.json`、`llms.txt`、`NOTICE`，补 `./node` 与 `./schema` 的 `types`；CLI 与 Skill 脚本加可执行权限；Pages 移除未引用的 `demo-intro.gif` / `preview.svg`，修复 `examples/README.md` 发布路径；`validate` 工作流在 `main` 推送时也校验 Demo 同步并新增 `npm pack --dry-run`。
- **文档**：`docs/integration.md` 版本号与示例 Provider 更新；`docs/platforms.md` 标明为历史快照。

### Changed

- **收敛为 Provider-only（breaking）**：注销第二数据域（运行时清单），Demo 移除对应页签、统计、详情与深链；`src/`、`bin/`、`types/`、`scripts/` 只保留 Provider 读取、校验与导出路径。
- 默认 `README.md` 改为简体中文；英文版迁至 `README.en.md`，日 / 韩 / 西 / 法四份同步改为只描述 Provider。
- Demo 介绍区统计改为「Provider / 接入点」两块，提示词改为 manifest 先行、只拉 providers / tiers / schema。
- `manifest.json` 更新为 0.7.0、108 Provider / 142 接入点，`agentPrompt` 改为 `providerPrompt`。

### Removed

- `data/agents.json` 及 `package.json` 对应 `exports` 入口。
- 运行时清单相关的类型声明、`createRegistry` 字段、查询函数、CLI `agents` 命令、Schema 校验器与词汇。
- Pages / build-demo / validate 工作流中的运行时清单路径与命令。
- 旧 `docs/release-0.6.0.md`，以 `docs/release-0.7.0.md` 替代。

## 0.6.0

### Changed

- **移除 `status` 分类（breaking）**：`verified` / `reference` / `stale` 从数据、Schema、校验器、CLI、Demo、类型与文档中全部删除；Demo 不再有状态筛选、状态徽标与「全部状态」下拉。`verifiedAt` 保留，仅作审计日期记录，不参与分类、筛选或渲染。
- **126 条全量官方复核**：每条的 baseURL、接入面路径、鉴权方式与计费模式都必须有官方文档站或厂商官方 GitHub 仓库依据。结论：确认 14 条、修正 32 条、因补不齐官方依据移除 17 条。
- Provider 总数 126 → **108**；`starter` 12 / `mainstream` 37 / `full` 108。
- `codestral` 并入 `mistral`：官方 SDK 与文档统一走 `api.mistral.ai/v1`，同品牌同端点不再单独建条，`codestral` 保留为 alias。
- `scripts/omniroute-url-fixture.json` 从「第三方源金标准」改为 imported 条目的 requestURL 快照，随官方更正同步，避免「改了值还叫金标准」。
- README 重写为短版：定位、在线 Demo、Quick Start、数据文件与核心字段、校验与发布、贡献入口；移除长篇审计历史与重复统计。

### Removed

- 17 条因无法在官方源核实 baseURL / 鉴权 / 计费而移除：`agentrouter`、`bai`、`chenzk`（原域名已停用）、`crof`（已关停转 Nahcrof）、`factory`（官方仅 Droid 会话接口）、`gitlawb`（仅单一中转基址）、`kie`（chat 端点按模型分前缀）、`lambda-ai`（官方公告 Inference API 下线）、`llamagate`（域名无 DNS）、`modal`（无托管 LLM 网关）、`monsterapi`（2025-07 停服）、`nube`（VPS 商，无 LLM API）、`predibase`（被收购、独立 API 停摆）、`sumopod`（仅 VPS 条款）、`tabitoken`、`v0-vercel`（订阅制产品入口）、`x5lab`。

### Fixed

- baseURL 修正：`iflytek`（`spark-api-open.xf-yun.com/v1` → 星辰 MaaS `maas-api.cn-huabei-1.xf-yun.com/v2`）、`liquid`（`api.liquid.ai/openai/v1`）、`galadriel`（`.ai` → `api.galadriel.com/v1/verified`）、`bazaarlink`（`api.bazaarlink.ai/v1`）、`tokenrouter`（`.com` → `.io`）、`token-kiosk`（`api-token-kiosk.gaib.ai/v1`）、`bytez`（`api.bytez.com/models/v2/openai/v1`）、`wandb`（`api.inference.wandb.ai/v1`）、`nous-research`（`inference-api.nousresearch.com/v1`）、`runcrate`（`api.runcrate.ai/v1`）、`publicai`（`api.publicai.co/v1`）、`charm-hyper`（`hyper.charm.land/v1`）、`heroku`（`us.inference.heroku.com/v1`）。
- 鉴权修正：`pioneer`（`x-api-key` → Bearer）、`xiaomi-mimo`（Anthropic 面 `x-api-key` → 官方 `api-key`）、`sarvam`（主 `api-subscription-key`，兼容 Bearer）。
- 计费口径修正（官方价格页有据才写具体值，否则 `unknown`）：`hetzner`、`typhoon` 改为免费，`inception`、`coze`、`agnes`、`ant-ling` 等改为混合，`internlm`、`freemodel-dev`、`galadriel`、`codestral` 标 `unknown`。
- 删除 `agentrouter` 后，smoke 的接入面级鉴权回归改用 `xiaomi-mimo`；被移除条目加入「不应存在」回归清单。


## 0.5.0

### Added

- 新增 6 个 Provider（均按官方文档建档，不带 `imported`）：
  - `sglang`：本地运行时 OpenAI 兼容 `http://localhost:30000/v1`，默认无鉴权，仅服务端启用 `--api-key` 时填 Key。
  - `nebius`：Nebius AI Studio `https://api.studio.nebius.com/v1`，Bearer。
  - `gmi-cloud`：GMI Cloud `https://api.gmi-serving.com/v1`，Bearer。
  - `litellm-proxy`：LiteLLM 自托管代理 `http://localhost:4000/v1`，Bearer 虚拟 Key，`free`。
  - `portkey-gateway`：Portkey 托管网关 `https://aigw.portkey.ai/v1`，Chat / Responses / Messages 三接入面。
  - `requesty`：Requesty 路由网关 `https://router.requesty.ai/v1`，Chat / Responses / Anthropic Messages。
- 既有条目补官方接入面：`openai`、`upstage`、`plamo` 补 OpenAI Responses 面；`google-gemini` 补 OpenAI 兼容层；`perplexity` 补 Agent API 面；`moonshot-kimi` 补 Anthropic 兼容面；`ollama-cloud`、`openrouter`、`vercel-ai-gateway`、`nanogpt`、`orcarouter`、`openadapter` 补 Anthropic Messages 面（`vercel-ai-gateway`、`nanogpt` 另补 Responses 面）。

### Changed

- 15 条 OmniRoute 导入条目经官方文档逐字核对后纳入人工维护，移除 `imported` 标记并补 `verifiedAt: 2026-11-15`：`cohere`、`ai21`、`perplexity`、`writer`、`upstage`、`plamo`、`ollama-cloud`、`huggingface`、`cerebras`、`deepinfra`、`vercel-ai-gateway`、`aimlapi`、`nanogpt`、`orcarouter`、`openadapter`。
- Provider 总数 120 → 126（47 人工维护 + 79 导入）；`starter` 12 / `mainstream` 37 / `full` 126，README、package、Demo、tiers、测试与 URL 金标准同步。
- 本轮 51 条变更全部附官方文档 URL（共 99 条依据）；OmniRoute、models.dev、OpenRouter 目录、LiteLLM provider 列表等第三方来源仅作发现线索，不作为字段最终依据；核不到官方逐字依据的条目不纳入人工维护。
- 仍属导入的条目不带 `verifiedAt`，本轮仅按官方文档修正 docs 深链、备注与风险分级。
- 6 个新增条目的图标全部在构建时内联为 data URI（2 个取 Lobe 单色 SVG，4 个按品牌色生成首字母 SVG）；内嵌图标数 126 = Provider 总数，Demo 运行时零外部图源。

### Fixed

- 修正 baseURL / 主机：`cohere` `api.cohere.com/compatibility/v1` → `api.cohere.ai/compatibility/v1`；`gigachat` `gigachat.devices.sberbank.ru/api/v1` → `api.giga.chat/v1`；`minimax` `api.minimax.chat/v1` → `api.minimax.cn/v1`（Anthropic 面 `api.minimax.cn/anthropic`，移除误置的 `api.minimaxi.com`）；`together` `api.together.xyz/v1` → `api.together.ai/v1`；`hyperbolic` `api.hyperbolic.xyz/v1` → `api.hyperbolic.ai/inference/v1`；`nanogpt` baseURL 与 `probe.modelsUrl` 改为 `api.nano-gpt.com/api/v1`。
- 修正端点 path：`writer` `/chat/completions` → `/chat`；`perplexity` Agent 面规范为 `/v1/agent`；`dashscope` Token Plan Anthropic 面 path `/messages` → `/v1/messages`，baseURL 去掉冗余 `/v1`。
- 补齐一批导入条目的官方文档深链（原仅裸域名）：`meta-llama`、`modelscope`、`stepfun`、`baichuan`、`yi`、`qiniu`、`novita`、`sambanova`、`nvidia`、`baseten`、`featherless-ai`、`chutes`、`scaleway`、`friendliai`、`inference-net`、`aimlapi`、`nanogpt`、`orcarouter`、`openadapter`、`huggingface`、`cerebras`、`deepinfra`、`ai21`、`perplexity`、`writer`、`upstage`、`plamo`、`cohere`、`gigachat`、`byteplus`、`lmstudio`、`hyperbolic` 等。
- 移出 OmniRoute 投影集合 2 条：`gigachat`、`hyperbolic` 经官方更正过端点后，不再作为「OmniRoute 源金标准」投影保留，两条均移除 `imported` 标记并从 URL 金标准 fixture 删除——`hyperbolic` 补 `verifiedAt: 2026-11-15`；`gigachat` 鉴权需 OAuth 换取短期 token、运行时不建模该换流流程。金标准 fixture 只保留仍属导入条目的原始投影，不再是「改了值还叫金标准」。`lmstudio`、`openrouter` 的 `verifiedAt` 统一为 `2026-11-15`。

## 0.4.0

### Changed

- 同品牌的多连接方式合并为一条 Provider，连接方式统一放进 `endpoints[]`：Z.ai Coding Plan、火山方舟 Coding / Agent Plan、Kimi Code、MiniMax 国内站、Qwen Cloud Token Plan、小米 MiMo Token Plan、Agnes 中国站、Gitlawb GMI 上游、Perplexity Agent 共 11 条并入 10 条主条目（Alibaba Token Plan 的 Anthropic 面归入阿里云百炼）。旧 ID 保留为 `aliases`，深链仍可解析。
- Provider 总数 131 → 120（24 条人工 + 96 条导入）；`starter` 12 / `mainstream` 37 / `full` 120，README、package、Demo、tiers、测试与 URL 金标准同步。
- 合并条目按接入面拆分计费：火山方舟、Moonshot Kimi、Qwen Cloud、Xiaomi MiMo 等标记为 `billing.mode: "mixed"`；端点级鉴权保留 `x-api-key` / `bearer` 差异。

### Added

- 每个 Provider 都有可用图标：72 个使用真实 Lobe Icons slug；48 个 Lobe 未覆盖的网关使用 `icon.source: "favicon"` + 官网 favicon URL（`icon.horse`），仓库不分发 Logo 文件。
- Demo 的 `logoNode` 支持 `icon.url`，并改为「先显示品牌色首字母块、图片加载成功再覆盖」；离线或 404 时不再出现空白方块。

### Fixed

- 修正大量导入条目把 Material Symbols 名（`auto-awesome`、`hub`、`cloud`、`router` 等）写进 `icon.slug`、导致 Lobe CDN 404 的问题。
- Demo 图标改为构建时内嵌（`data/icon-embeds.json`），去掉 unpkg / icon.horse 运行时依赖；120 个图标全部即时显示，失败仍保留首字母回退。
- 图标改用 Lobe 彩色版 SVG，没有彩色版的单色图标按品牌色着色，修复整页品牌图标显示为黑白的问题。
- 移除 `doubao-desktop` Agent：豆包桌面端没有公开 API / ACP / runtime，不是 Agent 运行时；Agent 数量 8 → 7。同步校正 CodeBuddy Code、ZCode、Herdr、T3 Code 的官方文档地址。
- Schema / 校验器支持 `icon.source: "favicon"`，并强制 favicon 来源必须带 `icon.url`。

## 0.3.4

### Changed

- 包名与仓库名统一为 `llm-provider-kit`：`package.json`、README、集成文档、React 示例、导出的 TS 头部注释与 Schema `$id` 全部同步；CLI 保留 `provider-registry` 兼容别名。
- `package.json` 的 `repository` / `homepage` / `bugs` 指向真实仓库 `lawson2019/llm-provider-kit`，不再使用 `your-org` 占位。
- README 重写开头、试用路径与仓库结构，补充在线 Demo 地址、CI / Pages 徽章，并说明条目核对口径。
- Demo 品牌化为「LLM Provider Kit」：更新页面标题、meta 描述、顶部 GitHub 入口与页脚声明。

### Added

- `.github/workflows/pages.yml`：push 到 `main` 时构建 `demo/index.html` 并发布到 GitHub Pages（<https://lawson2019.github.io/llm-provider-kit/>），Demo 原始文件即线上站点。
- `.github/workflows/build-demo.yml`：数据或模板变化后自动重建并提交 `demo/index.html`，避免生成产物与源数据脱节；`validate` 在 PR 上仍检查产物是否同步。

## 0.3.3

### Security

- Demo 的请求预览和「复制 JSON」现在只输出脱敏后的配置，不再把原始 API Key / Token 写入 DOM 或剪贴板；React 参考组件与 skill 模板同步。
- Demo 的请求配置补齐 `endpoint.auth` 接入面级鉴权覆盖，和核心库 `buildRequestConfig()` 对齐；新增 142 个 provider/endpoint 组合的 parity 回归。

### Fixed

- CI 与 README 中的 `show workbuddy` 示例移除；该条已在 0.3.2 删除。CI 增加 `test:demo` 与 `test:scaffold`。
- `docs/integration.md` 的 tgz 版本从 0.2.0 更新为 0.3.3；`docs/omniroute-import.md` 的无 `probe.modelsUrl` 数字更新为 61/104。
- `inferAuthMode` / `inferBillingMode` 从 `registry.mjs`、`fields.mjs` 抽到共享 `src/infer.mjs`。
- 生成器复制模块清单补上 `infer.mjs`，避免生成的页面缺依赖。

### Added

- `provider-registry-builder` skill 增加 `--stack vanilla` 静态模板：`index.html + app.js + styles.css`，无需 React/Vite。
- 生成页增加 Provider 搜索、`?provider=` 深链、tier 条数统计和订阅提示去重。
- README 增加「Schema 能力 ≠ 当前数据覆盖」表，明确 oauth / device-code / browser-cookie / local-session / session 当前为 0 条。
- `test:demo`、`test:scaffold`、`test:all` 脚本。

## 0.3.2

- 删除 5 条 session-only Provider，统一为 131 条。
- README / 导入说明补充条目核对口径。

## 0.3.1

- 修复 OmniRoute 导入审计的 3 个 P0、6 个 P1；新增 `endpoint.auth`。

## 0.3.0

- 从 OmniRoute 导入 104 条 API Key Provider。
