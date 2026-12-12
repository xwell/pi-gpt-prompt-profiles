# pi-gpt-prompt-profiles

English | [简体中文](https://github.com/xwell/pi-gpt-prompt-profiles/blob/main/README.zh-CN.md)

Three fixed prompt profiles for GPT-6 / 6.1, GPT-6.2, and GPT-6.3 Astra in Pi, covering coding, code review/design advice, writing, and UI design preferences. Use them with Pi directly or alongside stage-specific instructions from Trellis and OpenSpec. The prompts are written in English and ask the model to respond in the reader's language.

## Installation

Install from GitHub:

```sh
pi install git:github.com/xwell/pi-gpt-prompt-profiles
```

For local development:

```sh
git clone https://github.com/xwell/pi-gpt-prompt-profiles.git
cd pi-gpt-prompt-profiles
pi install .
```

Run `/reload` in an existing Pi session, or restart Pi. Once the package is published to npm, you can also run:

```sh
pi install npm:pi-gpt-prompt-profiles
```

When migrating from `pi-gpt6-prompt-profiles`, use `pi list` to find the old source, run `pi remove <old-source>`, and then install the new package. Keep one source installed at a time.

The original release was verified with Pi 1.5.2 and uses its structured system-prompt interface. After migration to this repository, offline checks with Pi 1.8.0 covered extension loading, prompt stability, model switching, and preservation of workflow sections. The request-location table below retains the original release's historical verification results. The extension matches model IDs and API types, supporting custom provider names.

| Models | Default preferences |
| --- | --- |
| `gpt-6-astra`, `gpt-6-sol`, `gpt-6-luna`, `gpt-6.1-sol`, `gpt-6.1-sol-fast`, `gpt-6.1-terra` | Match verification to the change, answer directly, and reduce repeated checks and formulaic summaries |
| `gpt-6.2-astra`, `gpt-6.2-sol` | Preserve external behavior while updating in-repo callers directly instead of leaving shims, add tests for concrete regressions, and make final explanations understandable on their own |
| `gpt-6.3-astra` | Keep project conventions and visual references while trimming broad UI/style scaffolding; evaluate challenges on their merits, pivot around self-created obstacles within scope, share milestone progress updates on ongoing multi-step work, and keep internal context out of outward writing |

All three profiles validate at external/untrusted boundaries, trust invariant-checked internal callers, prefer failing fast over silent fallbacks, and weigh expected real-world loss (`likelihood × impact`) against architectural entropy during both implementation and code/design review. For UI work, all profiles follow the project's existing design system and visual references, while GPT-6 / 6.1 and GPT-6.2 also include general hierarchy, imagery, and copy guidance (trimmed for GPT-6.3 Astra per OpenAI's guide). The user, project, and active workflow determine deliverables, approvals, and required checks. Read and edit the complete prompts in `index.js`.

## Providers and caching

During `before_agent_start`, the extension updates only its own `systemPromptOptions.sections.pi_gpt_prompt_preferences` section. Models in the same group use fixed text, so follow-up questions and switches between frontend and backend tasks retain the same profile. Other models run without these preferences. If a workflow forces a complete system-prompt replacement, Pi uses that workflow's prompt.

| Verified path | Location in the first request of a new Pi 1.5.2 session |
| --- | --- |
| cpa, `openai-responses`, reasoning model with the developer role enabled | The `developer` message at `input[0]` |
| CLIProxyAPI provider 1.4.25, `cliproxyapi-codex-responses` | Top-level `instructions` |

Model matching also supports Pi's native `openai-codex-responses`. Pi and the provider manage request serialization, session restoration, tools, and cache keys. GPT-6.2 and later models place top-level `instructions` after `input` in the Responses API, so this text has different prefix-reuse conditions on the Codex path compared with the standard Responses path. Actual cache hits also depend on the upstream proxy, model, and caching policy. Compare `usage.input_tokens_details.cached_tokens` across consecutive requests using the same model in the same session. [OpenAI model guide](https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.3-astra) · [Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)

## Verification and publishing

Run these commands from the package directory containing this README:

```sh
npm test
npm pack --dry-run
```

Before publishing, confirm that the package name in `package.json` is available. You can also use a scoped name you control, such as `@scope/pi-gpt-prompt-profiles`, and update the installation examples accordingly. The repository uses the MIT license, declared in `package.json` and included as `LICENSE`. Log in to npm and publish:

```sh
npm login
npm publish --access public
```

The `pi-package` keyword makes a public npm package eligible for discovery in the Pi package gallery. `pi.extensions` declares the entry point. The published package includes package metadata, the entry point, both READMEs, and LICENSE. Users can update with `pi update --extensions`. When switching from a local development source to npm, find the local source with `pi list` and remove it with `pi remove <local-source>` first. [Pi package documentation](https://docs.pi.dev/latest/packages) · [Pi package gallery](https://pi.dev/packages)

### Automated releases

The workflow in `.github/workflows/publish.yml` runs tests and packaging checks for pushes to `main` and pull requests targeting `main`. Pushing a stable version tag such as `v0.1.1` runs the checks and publishes to npm using trusted publishing (OIDC).

After the initial manual publication, configure the package's trusted publisher on npm with repository `xwell/pi-gpt-prompt-profiles`, workflow filename `publish.yml`, and permission to run `npm publish`. You can also configure it from an authenticated terminal:

```sh
npm trust github pi-gpt-prompt-profiles --file publish.yml --repository xwell/pi-gpt-prompt-profiles --allow-publish --yes
```

For each later release, update `package.json` to the new stable `X.Y.Z` version and commit the changes. Then create and push the matching tag. For version `0.1.1`:

```sh
git tag -a v0.1.1 -m "Release v0.1.1"
git push origin main v0.1.1
```

The workflow checks that the tag matches the package version before publishing. The initial `0.1.0` release is published manually; subsequent tags should use a new version. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
