<p align="center">
  <!-- Replace with your generated banner image -->
  <img src="docs/assets/banner.png" alt="Angular Upgrade Kit Banner" width="100%" />
</p>

<h1 align="center">🔺 Angular Upgrade Kit</h1>

<p align="center">
  <strong>A subagent pipeline for upgrading Angular applications across ANY major version — from v2 to v22</strong>
</p>

<p align="center">
  <a href="https://github.com/Acheron-AI/angular-upgrade-kit/releases"><img src="https://img.shields.io/badge/version-2.0.0-blue?style=for-the-badge" alt="Version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="License" /></a>
  <a href="https://angular.dev"><img src="https://img.shields.io/badge/Angular-v2%E2%80%93v22-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular" /></a>
  <a href="https://docs.anthropic.com/en/docs/claude-code"><img src="https://img.shields.io/badge/Claude%20Code-Plugin-6B4FBB?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6Ii8+PC9zdmc+" alt="Claude Code" /></a>
  <a href="https://github.com/Acheron-AI/angular-upgrade-kit/stargazers"><img src="https://img.shields.io/github/stars/Acheron-AI/angular-upgrade-kit?style=for-the-badge&color=yellow" alt="Stars" /></a>
</p>

<p align="center">
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-features">Features</a> •
  <a href="#-how-it-works">How It Works</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-documentation">Docs</a> •
  <a href="#-contributing">Contributing</a>
</p>

---

<p align="center">
  <!-- Replace with your recorded intro GIF -->
  <img src="docs/assets/intro.gif" alt="Angular Upgrade Kit Intro" width="800" />
</p>

---

## 💡 Why This Exists

Angular upgrades are painful. **Really painful.**

If you've ever tried upgrading an enterprise Angular app across multiple major versions, you know the drill:

- 📖 Reading changelogs for _every_ version in between
- 🔍 Hunting for breaking changes across hundreds of files
- 🛠️ Manually fixing TypeScript errors, template syntax, and deprecated APIs
- 🔄 Running `ng update`, fixing, building, testing... _over and over_
- 😰 Praying nothing breaks in production

We faced this exact nightmare: **a 142-component enterprise monorepo stuck on Angular 9.1**, needing to reach v21. That's **12 major version jumps**, each with its own breaking changes, Node.js requirements, and TypeScript constraints.

So we built this — a **Claude Code plugin** that turns Angular upgrades into an orchestrated, agent-driven pipeline. Eight specialized AI agents work together, each with a focused role and the right-sized model, handing off through files so every step stays small, auditable and cheap.

> **The result?** Angular 9.1 → 21. 142 components. 55 services. 46 modules. 3 internal libraries. **Zero regressions.**

---

## ✨ Features

| | Feature | Description |
|---|---------|-------------|
| 🎯 | **Any Version → Latest** | v2 through v22 with 19 step reference files and an official-sourced [compatibility table](skills/angular-upgrade-kit/references/compatibility.md) |
| 🤖 | **8 AI Agents** | Planner, Scout, Upgrader, Builder, Fixer, Test Runner, UI Tester, Verifier |
| 💸 | **Token-Lean by Design** | Haiku for scanning/building, Sonnet for upgrading/judging, Opus only for root-cause fixing; logs stay on disk |
| 🔒 | **Safety Hooks** | Block destructive commands, protect state files, record build failures as blockers, flag `@ts-ignore`/`as any` |
| 📚 | **Version Knowledge** | Breaking changes with BEFORE/AFTER code, migration commands and scout grep patterns for every step |
| 🧩 | **Angular CLI MCP** | Official, version-aware Angular docs and best practices (Playwright opt-in for UI tests) |
| 🔄 | **Three-Era Strategy** | Handles Pre-CLI (v2–v5), Early CLI (v6–v11), and Modern (v12+) Angular |
| 📊 | **Progress Tracking** | `upgrade/state.json`, per-step reports, audit logs, GO/NO-GO verdicts |
| 🛡️ | **Zero Dependencies** | Hooks and scripts use Node.js built-ins only; tested on Linux, macOS and Windows |
| 📺 | **Optional Agent Teams** | `--team` runs the step as an experimental Agent Team in tmux panes |

---

## 🤖 How It Works

### The Pipeline

The main session only orchestrates. Each phase runs in its own subagent, writes a report to `upgrade/reports/`, and returns a one-line verdict:

```
/angular-upgrade-kit:upgrade-to 22
   │
   ├─► @scout        (haiku)   read-only scan ............ CLEAR / BLOCKED
   ├─► @upgrader     (sonnet)  ng update + reference fixes  UPGRADE_APPLIED
   ├─► @builder      (haiku)   libs → app, error digest ... BUILD_PASSED / FAILED
   │      ⇅  up to 3 cycles
   │   @fixer        (opus)    root-cause fixes ........... FIXES_APPLIED
   ├─► @test-runner  (haiku)   Karma or Vitest ............ TESTS_PASSED / PARTIAL / FAILED
   └─► @verifier     (sonnet)  GO / NO-GO gate ─► git commit + state update
```

### Model & Token Strategy

| Agent | Model | Effort | Why |
|-------|-------|--------|-----|
| scout, builder, test-runner | `haiku` | low | Grep, run commands, summarise — no deep reasoning needed |
| planner, upgrader, verifier | `sonnet` | medium | Follow references, apply known fixes, make the gate decision |
| ui-tester | `sonnet` | low | Reads page snapshots |
| **fixer** | **`opus`** | **high** | Root-cause diagnosis — one correct fix is cheaper than three retry cycles |

- Aliases (`haiku` / `sonnet` / `opus`) always resolve to the newest model in each family.
- Every agent has a `maxTurns` cap, so a stuck loop cannot run away.
- Full `ng update` / build / test output goes to `upgrade/logs/`; only grep'd error lines enter context.
- To put everything on one model, set `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` plus `CLAUDE_CODE_SUBAGENT_MODEL=sonnet`. To change effort globally, set `CLAUDE_CODE_EFFORT_LEVEL`.
- Start each version step in a fresh session (`/clear`). State lives on disk, so nothing is lost.

### The Three-Era Strategy

The plugin recognizes that Angular upgrades fall into three distinct eras, each requiring a fundamentally different approach:

```
Era 1: Pre-CLI (v2→v5)          Era 2: Early CLI (v6→v11)        Era 3: Modern (v12→v22) 
┌─────────────────────┐         ┌─────────────────────┐         ┌─────────────────────┐
│ • Manual pkg edits  │         │ • ng update works   │         │ • Full schematics   │
│ • No schematics     │  v5→v6  │ • View Engine era   │ v11→v12 │ • Ivy-only          │
│ • SystemJS/Webpack  │ ──────► │ • RxJS 5→6 → 6→7   │ ──────► │ • Subagent pipeline │
│ • Node 6.x/8.x     │  ERA    │ • Ivy preview→def   │  ERA    │ • MDC, Signals      │
│ • TS 2.x            │  SHIFT  │ • Node 8→12.x      │  SHIFT  │ • Node 14→24.x     │
└─────────────────────┘         └─────────────────────┘         └─────────────────────┘
```

---

## 🚀 Quick Start

```bash
# 1. Plan the path from your version to the latest
/angular-upgrade-kit:upgrade-plan

# 2. Upgrade one major at a time
/angular-upgrade-kit:upgrade-to 22

# 3. Check progress
/angular-upgrade-kit:upgrade-status

# 4. After a NO-GO and manual fixes
/angular-upgrade-kit:upgrade-fix
```

### All Skills

| Skill | Purpose |
|-------|---------|
| `/angular-upgrade-kit:upgrade-plan [target]` | Roadmap with Node switches, hard stops, third-party risks |
| `/angular-upgrade-kit:upgrade-to <V> [--team]` | Upgrade exactly one major via the subagent pipeline; commits on GO |
| `/angular-upgrade-kit:upgrade-mdc` | v14→v15 Material MDC migration (4 parallel subagents) |
| `/angular-upgrade-kit:upgrade-controlflow` | `*ngIf/*ngFor/*ngSwitch` → `@if/@for/@switch` (v17+) |
| `/angular-upgrade-kit:upgrade-status` | Progress dashboard (runs on Haiku) |
| `/angular-upgrade-kit:upgrade-fix` | Re-run build → fix → test → verify |
| `/angular-upgrade-kit:upgrade-verify` | Re-run only the GO/NO-GO gate |
| `/angular-upgrade-kit:test-ui [port]` | On-demand Playwright smoke test |

> Manual `.claude/` installs drop the prefix: `/upgrade-plan`, `/upgrade-to 22`, …

---

## 📦 Installation

### Method 1: Marketplace (recommended)

```bash
/plugin marketplace add Acheron-AI/angular-upgrade-kit
/plugin install angular-upgrade-kit@acheron-angular-marketplace
```

### Method 2: Try it from a clone (no install)

```bash
git clone https://github.com/Acheron-AI/angular-upgrade-kit.git
claude --plugin-dir ./angular-upgrade-kit
```

### Method 3: Copy into a project (no plugin system)

```bash
git clone https://github.com/Acheron-AI/angular-upgrade-kit.git
node angular-upgrade-kit/scripts/install.js --project /path/to/your/app   # or --global
```

The installer copies agents, skills, hooks and scripts into `.claude/`, and merges the hooks into `.claude/settings.json` without touching your own hooks.

### Requirements

- Claude Code with plugin support
- Node.js (any version your Angular step needs; the hooks run on Node ≥ 14)
- Optional: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, only for `--team` mode

---

## 📋 Version Compatibility Matrix

Full Node / TypeScript / RxJS ranges for every minor: **[compatibility.md](skills/angular-upgrade-kit/references/compatibility.md)**. It is copied from [angular.dev/reference/versions](https://angular.dev/reference/versions).

| Step | Difficulty | Why |
|------|-----------|-----|
| v5 → v6 | 🔴 Hard | RxJS 5→6, CLI workspace, `ng update` arrives |
| v8 → v9 | 🟡 Medium | Ivy becomes the default |
| v11 → v13 | 🟡 Medium | Webpack 5, View Engine removed, TSLint → ESLint |
| v14 → v15 | 🔴 Hard | Material MDC rewrite (`/upgrade-mdc`) |
| v16 → v17 | 🟡 Medium | esbuild builder, control flow |
| v20 → v21 | 🟡 Medium | Zoneless default, TypeScript 5.9 |
| **v21 → v22** | 🟡 Medium | OnPush + strictTemplates defaults, TypeScript 6.0, Node ≥ 22.22, fetch HttpClient |
| all others | 🟢 Easy | Schematics do most of the work |

> Since v22, Angular ships **one major per year** (v23 ≈ June 2027).

---

## 📂 Plugin Structure

```
angular-upgrade-kit/
├── .claude-plugin/          # plugin.json, marketplace.json, icon.png
├── .mcp.json                # Angular CLI MCP server (read-only)
├── agents/                  # 8 subagents (model / effort / maxTurns in frontmatter)
├── skills/
│   ├── angular-upgrade-kit/ # Knowledge + references/ (19 steps + compatibility.md)
│   ├── upgrade-plan/        # /angular-upgrade-kit:upgrade-plan
│   ├── upgrade-to/          # /angular-upgrade-kit:upgrade-to <V> [--team]
│   ├── upgrade-mdc/  upgrade-controlflow/  upgrade-fix/
│   ├── upgrade-verify/  upgrade-status/  test-ui/
│   ├── material-mdc/        # MDC class mapping & Sass theming (knowledge)
│   └── rxjs7/               # RxJS 6→7 patterns (knowledge)
├── hooks/
│   ├── hooks.json           # Hook registration
│   ├── lib/io.js            # Shared stdin/JSON helpers
│   ├── session-start.js  session-end.js  subagent-log.js
│   ├── pre-bash-guard.js  pre-edit-guard.js
│   └── post-bash-gate.js  post-edit-guard.js
├── scripts/
│   ├── upgrade-state.js     # The only writer of upgrade/state.json
│   ├── validate-plugin.js   # Structure / frontmatter / link checks
│   └── install.js           # Manual install into .claude/
├── tests/hooks.test.js      # node --test tests/hooks.test.js
├── schemas/                 # upgrade-state JSON schema
├── docs/  examples/
```

---

## 🔌 Extensibility

### Adding Support for v23+

When Angular v23 is released (≈ June 2027):

1. Create `skills/angular-upgrade-kit/references/v22-to-v23.md` from the 23.0.0 changelogs. Follow [CONTRIBUTING.md](CONTRIBUTING.md)
2. Add the row to `references/compatibility.md`, and the step to the table in `skills/angular-upgrade-kit/SKILL.md`
3. Add v23 scout patterns to `agents/scout.md`
4. Run `node scripts/validate-plugin.js` and `node --test tests/hooks.test.js`, then submit a PR

The planner reads `npm view @angular/core dist-tags.latest`, so no version is hard-coded.

### Project-Specific Module Skills

For complex projects, you can add module-specific skill files that give agents deeper knowledge about your architecture. See `examples/module-skills/` for templates.

---

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [Architecture](docs/ARCHITECTURE.md) | Plugin structure, pipeline, hook lifecycle |
| [How Agents Work](docs/HOW-AGENTS-WORK.md) | Agent roles, models, verdict contract, team mode |
| [Hooks Reference](docs/HOOKS-REFERENCE.md) | All hooks with events, inputs, outputs |
| [Version Reference](docs/VERSION-REFERENCE.md) | Step-by-step guide index, v2→v22 |
| [Settings Reference](docs/SETTINGS-REFERENCE.md) | Configuration, MCP servers, directory structure |
| [Contributing](CONTRIBUTING.md) | How to add versions, improve agents, submit PRs |
| [Security](SECURITY.md) | Hook data handling, no external calls, exit codes |
| [Changelog](CHANGELOG.md) | Release history |

---

## 🏆 Production Results

This plugin was battle-tested during a real-world Angular upgrade:

| Metric | Value |
|--------|-------|
| **Source Version** | Angular 9.1 |
| **Target Version** | Angular 21 |
| **Version Jumps** | 12 major versions |
| **Components** | 142 |
| **Services** | 55 |
| **Modules** | 46 |
| **Internal Libraries** | 3 |
| **Regressions** | **0** |

---

## 🤝 Contributing

Contributions are welcome! Whether it's adding support for a new Angular version, improving agent behavior, or fixing bugs — every PR helps.

<a href="https://github.com/Acheron-AI/angular-upgrade-kit/graphs/contributors"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=for-the-badge" alt="PRs Welcome" /></a>

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## 🏢 Credits

<table>
  <tr>
    <td align="center">
      <strong>Tenshkumar K</strong><br/>
      <sub>Creator & Maintainer</sub><br/>
      <a href="https://www.linkedin.com/in/tenshkumar-k/">LinkedIn</a> •
      <a href="https://github.com/TENSHKUMAR-KKT-2004">GitHub</a>
    </td>
  </tr>
</table>

Built at [**Acheron Software Consultancy Pvt. Ltd.**](https://acheron-tech.com) — the first AI open-source contribution from [Acheron-AI](https://github.com/Acheron-AI).

---

## 📄 License

[MIT](LICENSE) — Free for personal and commercial use.

---

<p align="center">
  <sub>If this plugin saves you time, consider giving it a ⭐ on GitHub!</sub>
</p>
