---
name: angular-upgrade-kit
description: >
  Angular version upgrade automation using AI Agent Teams. Use when upgrading
  Angular applications across ANY major version (v2 through v21+), running ng update,
  fixing breaking changes, or automating the full upgrade pipeline.
  Triggers: "angular upgrade", "ng update", "upgrade to angular", "migrate angular",
  "breaking changes", any Angular version number (v2-v21), "upgrade-to", "upgrade-mdc",
  "upgrade angular version", "angular migration", "major version upgrade", "upgrade-plan".
tools: Read, Write, Edit, Bash, Glob, Grep
---

# Angular Upgrade Kit — AI Agent Teams

Automated Angular major version upgrade system using Claude Code Agent Teams.
Covers v2 → v21+ with 8 specialized agents, deterministic hooks, and 18 version-specific skill files.

## Quick Start

Plan your full upgrade path:
```
/upgrade-plan
```

Then upgrade to the next Angular version:
```
/upgrade-to <TARGET_VERSION>
```

Example: `/upgrade-to 17`

For Angular 14→15 (Material MDC — the hardest step):
```
/upgrade-mdc
```

## How It Works

Four specialized agents run in parallel tmux panes:
- **@planner** — Analyzes the full upgrade path and creates a roadmap
- **@scout** — Scans for breaking patterns BEFORE the upgrade
- **@upgrader** — Runs ng update and applies version-specific fixes
- **@builder** — Compiles, fixes errors, and runs tests

Each agent runs in its own isolated 200K context window.

## Three-Era Strategy

The plugin handles three distinct Angular eras:
- **Era 1 (v2–v5)**: Pre-CLI — manual package.json edits, no schematics
- **Era 2 (v6–v11)**: Early CLI — `ng update` available, View Engine era
- **Era 3 (v12–v21+)**: Modern — full schematics, Ivy-only, Agent Teams

## Available Commands

| Command | Purpose |
|---------|---------|
| `/upgrade-plan` | Generate full upgrade roadmap with effort estimates |
| `/upgrade-to <VERSION>` | Upgrade to the next Angular version |
| `/upgrade-mdc` | Angular 14→15 Material MDC migration (special command) |
| `/upgrade-status` | Show current upgrade progress |
| `/upgrade-fix` | Fix build errors after a failed upgrade step |
| `/upgrade-verify` | Verify the current version is production-ready |
| `/upgrade-controlflow` | Migrate *ngIf/*ngFor to @if/@for syntax |
| `/test-ui` | Run Playwright browser smoke tests |

## Version Reference Files

Load for exact breaking changes, before/after code examples, and CLI commands:

| Version | File | Key Change |
|---------|------|-----------|
| v2→v4 | [references/v2-to-v4.md](references/v2-to-v4.md) | Animations pkg, ng-template |
| v4→v5 | [references/v4-to-v5.md](references/v4-to-v5.md) | HttpClient replaces Http |
| v5→v6 | [references/v5-to-v6.md](references/v5-to-v6.md) | **ng update introduced!** RxJS 6 |
| v6→v7 | [references/v6-to-v7.md](references/v6-to-v7.md) | Renderer removed |
| v7→v8 | [references/v7-to-v8.md](references/v7-to-v8.md) | Lazy import syntax, ViewChild static |
| v8→v9 | [references/v8-to-v9.md](references/v8-to-v9.md) | **Ivy becomes default** |
| v9→v10 | [references/v9-to-v10.md](references/v9-to-v10.md) | IE 9/10 removed, strict mode |
| v10→v11 | [references/v10-to-v11.md](references/v10-to-v11.md) | TSLint deprecated, HMR |
| v11→v12 | [references/v11-to-v12.md](references/v11-to-v12.md) | Webpack 5, Ivy-only libs |
| v12→v13 | [references/v12-to-v13.md](references/v12-to-v13.md) | View Engine removed |
| v13→v14 | [references/v13-to-v14.md](references/v13-to-v14.md) | RxJS 7 required, Typed Forms |
| v14→v15 | [references/v14-to-v15.md](references/v14-to-v15.md) | **Material MDC rewrite** |
| v15→v16 | [references/v15-to-v16.md](references/v15-to-v16.md) | ngcc removed, Signals preview |
| v16→v17 | [references/v16-to-v17.md](references/v16-to-v17.md) | Control flow syntax, esbuild |
| v17→v18 | [references/v17-to-v18.md](references/v17-to-v18.md) | Functional guards, Signals stable |
| v18→v19 | [references/v18-to-v19.md](references/v18-to-v19.md) | Standalone default |
| v19→v20 | [references/v19-to-v20.md](references/v19-to-v20.md) | Karma removed |
| v20→v21 | [references/v20-to-v21.md](references/v20-to-v21.md) | Zoneless, Vitest |

## Node/TypeScript Requirements

| Angular | Node | TypeScript |
|---------|------|------------|
| 2 | ^6.9.5 | ~2.0 |
| 4 | ^6.9.5 | ~2.2 |
| 5 | ^6.9 / ^8.9 | 2.4–2.5 |
| 6 | ^8.9.4 | ~2.7 |
| 7 | ^8.9 / ^10.9 | ~3.1 |
| 8 | ^10.9 | ~3.4 |
| 9 | ^10.13 / ^12.11 | 3.6–3.7 |
| 10 | ^10.13 / ^12.11 | ~3.9 |
| 11 | ^10.13 / ^12.11 | ~4.0 |
| 12 | ^12.14 / ^14.15 | ~4.2–4.3 |
| 13 | 14.x / 16.x | ~4.4 |
| 14 | 14.x / 16.x | ~4.6-4.7 |
| 15 | 14.x / 16.x / 18.x | ~4.8 |
| 16 | 16.x / 18.x | ~5.0 |
| 17 | 18.x / 20.x | ~5.2 |
| 18 | 18.x / 20.x | ~5.4 |
| 19 | 18.x / 20.x / 22.x | ~5.5-5.6 |
| 20 | 20.x / 22.x | ~5.8 |
| 21 | 20.x / 22.x | ~5.8-5.9 |

## Standard ng update Pattern (every version)

```bash
# 1. Update library peerDependencies first (if monorepo)
# Read angular.json to detect library projects

# 2. Core + CLI
npx ng update @angular/core@{TARGET} @angular/cli@{TARGET} --allow-dirty --force

# 3. Material + CDK (if @angular/material is in dependencies)
npx ng update @angular/cdk@{TARGET} @angular/material@{TARGET} --allow-dirty --force

# 4. ng-packagr (if in devDependencies)
npm install ng-packagr@{TARGET} --save-dev

# 5. Build libraries then app (detect from angular.json)
ng build {LIBRARY_NAME} --configuration production
ng build --configuration production
```

## Monorepo Support

The plugin automatically detects monorepo setups:
- Checks for `projects/` directory
- Reads `angular.json` to find all library and application projects
- Updates all library `peerDependencies` before running `ng update`
- Builds libraries before the application (order matters for ng-packagr)

## Upgrade State

Progress is tracked in `upgrade/state.json`. Created automatically on first `/upgrade-to` run.
Reports are written to `upgrade/reports/`. Logs to `upgrade/logs/`.
