# pi-gpt-prompt-profiles

[English](https://github.com/xwell/pi-gpt-prompt-profiles/blob/main/README.md) | 简体中文

为 Pi 中的 GPT‑6 / 6.1、GPT‑6.2 和 GPT‑6.3 Astra 提供三组固定的编码、代码审查/架构评估、写作与界面设计偏好。适合直接使用 Pi，也可以配合 Trellis、OpenSpec 的阶段指令。提示词使用英文，要求模型使用读者的语言回复。

## 安装

从 GitHub 安装：

```sh
pi install git:github.com/xwell/pi-gpt-prompt-profiles
```

本地开发：

```sh
git clone https://github.com/xwell/pi-gpt-prompt-profiles.git
cd pi-gpt-prompt-profiles
pi install .
```

在已打开的 Pi 会话运行 `/reload`，或重新启动 Pi。发布到 npm 后，也可以运行：

```sh
pi install npm:pi-gpt-prompt-profiles
```

从旧版 `pi-gpt6-prompt-profiles` 迁移时，用 `pi list` 确认旧来源，再运行 `pi remove <旧来源>`，然后安装新版。每次只保留一个来源。

初版在 Pi 1.5.2 完成验证，使用结构化提示词接口。迁移到当前仓库后，在 Pi 1.8.0 完成离线扩展加载、提示词稳定性、模型切换和工作流区段保留检查。下方请求位置表保留初版的历史验证结果。扩展按模型 ID 和 API 类型识别，支持自定义 provider 名称。

| 模型 | 默认偏好 |
| --- | --- |
| `gpt-6-astra`、`gpt-6-sol`、`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-sol-fast`、`gpt-6.1-terra` | 按改动范围验证，直接回答，减少重复检查和模板化总结 |
| `gpt-6.2-astra`、`gpt-6.2-sol` | 保留外部依赖行为、仓内契约变更直接同步更新调用方而不留死兼容垫片，按具体回归补测试，交付说明能独立读懂 |
| `gpt-6.3-astra` | 保留项目约定与视觉参考、精简宽泛的界面与风格约束；基于证据评估异议，遇自生阻碍时在范围内换路推进，长任务按自然节点汇报进度，并区分写作参考上下文与对外沟通内容 |

三组均要求只在外部/不可信边界做校验、信任内部契约、优先快速失败（Fail-Fast）而非静默吞错兜底，并在写代码、审代码与方案评估时统一衡量「不修的期望损失（概率 × 影响）」与「修复引入的架构熵增」。做界面时，三组均沿用项目现有的设计系统与视觉参考，GPT‑6 / 6.1 与 GPT‑6.2 额外保留视觉层级、配图与文案的通用约束（GPT‑6.3 Astra 按官方指南移除这类宽泛前端约束）。用户、项目和当前工作流决定交付物、审批及必做检查。可以在 `index.js` 中查看和修改完整提示词。

## Provider 与缓存

扩展在 `before_agent_start` 只更新自己的 `systemPromptOptions.sections.pi_gpt_prompt_preferences`。选择模型后，同组规则文本固定，普通追问和前后端任务切换沿用同一段文本。其他模型不启用这些偏好。若工作流强制替换整个系统提示词，Pi 会采用该工作流的提示词。

| 已验证路径 | Pi 1.5.2 新会话首个请求中的位置 |
| --- | --- |
| cpa，`openai-responses`，启用 developer 角色的推理模型 | `input[0]` 的 `developer` 消息 |
| CLIProxyAPI provider 1.4.25，`cliproxyapi-codex-responses` | 顶层 `instructions` |

模型匹配也支持 Pi 原生 `openai-codex-responses`。请求序列化、会话恢复、工具和缓存键由 Pi 和 provider 管理。GPT‑6.2 及后续模型在 Responses API 上把顶层 `instructions` 排在 `input` 后，因此 Codex 路径的这段文本没有标准 Responses 路径相同的前缀复用条件。实际命中还取决于上游代理、模型及其缓存策略，可比较同一会话同一模型连续请求的 `usage.input_tokens_details.cached_tokens`。[OpenAI 模型指南](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.3-astra) · [提示词缓存](https://developers.openai.com/api/docs/guides/prompt-caching)

## 验证和发布

在包含此 README 的包目录运行：

```sh
npm test
npm pack --dry-run
```

发布前确认 `package.json` 中的包名可用，也可以改成自己有权限的 `@scope/pi-gpt-prompt-profiles`，并同步修改安装示例。仓库采用 MIT 许可证，已在 `package.json` 中声明，并随包包含 `LICENSE`。登录 npm，运行：

```sh
npm login
npm publish --access public
```

`pi-package` 关键词使公开的 npm 包可被 Pi 扩展市场索引。`pi.extensions` 已声明入口，发布清单包含包元数据、入口、中英文 README 和 LICENSE。其他机器用 `pi update --extensions` 更新。如果从本地开发版切换到 npm 版，先用 `pi list` 找到本地来源，再用 `pi remove <本地来源>` 移除。[Pi 包文档](https://docs.pi.dev/latest/packages) · [Pi 扩展市场](https://pi.dev/packages)

### 自动发布

`.github/workflows/publish.yml` 会在提交推送到 `main` 或拉取请求以 `main` 为目标时运行测试和打包检查。推送 `v0.1.1` 这样的正式版本 tag 时，会在检查通过后使用可信发布（OIDC）发布到 npm。

首次手动发布后，在 npm 包设置中配置可信发布者：仓库填写 `xwell/pi-gpt-prompt-profiles`，工作流文件名填写 `publish.yml`，并允许执行 `npm publish`。也可以在已登录的终端配置：

```sh
npm trust github pi-gpt-prompt-profiles --file publish.yml --repository xwell/pi-gpt-prompt-profiles --allow-publish --yes
```

后续每次发布，先将 `package.json` 更新为新的正式版本 `X.Y.Z` 并提交改动，然后创建、推送对应 tag。以 `0.1.1` 为例：

```sh
git tag -a v0.1.1 -m "Release v0.1.1"
git push origin main v0.1.1
```

工作流会在发布前校验 tag 与包版本一致。初始 `0.1.0` 版本通过本机手动发布，后续 tag 使用新的版本号。[npm 可信发布](https://docs.npmjs.com/trusted-publishers/)
