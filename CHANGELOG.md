# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.2] — 2026-12-23

### Fixed
- **Marketplace installs copied only the top-level files.** The plugin entry used a `git-subdir` source with path `"."`, and its sparse checkout skipped every folder, so agents, skills, hooks and scripts were missing. The entry now uses `"source": "./"`, the plugin's own folder in the marketplace repo. Reinstall or update to 2.0.2 to get the full plugin.

## [2.0.1] — 2026-12-23

### Changed
- New plugin icon: stacked version layers with a rising arrow and an orbit for the Haiku, Sonnet and Opus agents.
- New README banner: the v2 → v22 version track and the subagent pipeline color-coded by model. It replaces the banner that stopped at v21.
- Added `docs/assets/logo.svg`, the vector source of the mark.
- The 2.0.0 entry now also lists the full v2 → v21 reference audit.

## [2.0.0] — 2026-12-23

Angular 22 support, a plugin layout that current Claude Code actually loads, and a cheaper default pipeline.

### ⚠️ Breaking
- **Slash commands are now namespaced skills**: `/angular-upgrade-kit:upgrade-to 22` and so on (manual `.claude/` installs keep the bare names). `commands/` was removed.
- **Subagents are the default pipeline.** Agent Teams (tmux) are opt-in with `--team`.
- **Upgrade state is changed only through `scripts/upgrade-state.js`.** Direct edits to `upgrade/state.json` stay blocked.
- Root `settings.json` and `mcp.json` were removed. Use `hooks/hooks.json` and `.mcp.json`.

### Added
- `references/v21-to-v22.md` for Angular 22 (released 2026-06-03): TypeScript 6.0, Node ≥ 22.22, OnPush and strictTemplates defaults, fetch HttpClient, SSR host validation, router defaults, removed core APIs, and Material/CDK/Aria changes.
- `references/compatibility.md`: Node/TypeScript/RxJS ranges for every version, copied from angular.dev, plus the Node switch points.
- The Angular CLI MCP server (`@angular/cli mcp --read-only`), with version-aware docs and the `onpush_zoneless_migration` tool.
- `scripts/upgrade-state.js` (`init`, `start`, `complete`, `fail`, `resolve-blockers`, `baseline`, `show`).
- `scripts/validate-plugin.js` and `tests/hooks.test.js`. CI now runs them on Linux, Windows and macOS.
- Per-agent `model`, `effort` and `maxTurns`:
  - haiku: scout, builder, test-runner
  - sonnet: planner, upgrader, verifier, ui-tester
  - opus: fixer
- A verdict-line contract for every agent.
- `post-edit-guard` hook, which flags newly added `@ts-ignore` / `as any`.
- Plugin icon (`.claude-plugin/icon.png`) and a new README banner.

### Fixed
- **Hooks were never loaded.** They were in a root `settings.json`, written as plain strings, and used the non-existent events `SessionStop` and `SubagentSpawn`. They now use `hooks/hooks.json` with `SessionEnd`, `SubagentStart`/`SubagentStop` and `PostToolUseFailure`.
- **The build gate never fired**, because failed Bash commands arrive as `PostToolUseFailure`, and because `| tee` hid the exit code.
- **Hook messages Claude could not see.** Messages went to stderr on exit 0, and SessionStart context used the wrong shape.
- **The skill's `tools:` field was ignored.** It is now `allowed-tools:`.
- **MCP:** `@anthropic-ai/mcp-playwright` and `@anthropic-ai/mcp-fetch` don't exist, and the undocumented `disabled`/`description` fields were removed. Playwright is now an opt-in (`@playwright/mcp`).
- **The scout could not write its report or check peer dependencies**, and it read a reference file path that does not exist.
- **Blockers could never be cleared**, because `state.json` edits are blocked. They are now cleared with `resolve-blockers`.
- The edit guard missed Windows paths. A PowerShell notification interpolated command text, and SessionEnd ran slow work over its 1.5 s budget.
- **Reference content:** every reference from v2→v4 to v20→v21 was audited against the official Angular, Angular CLI and Angular Material changelogs and the update guide. Wrong removed-vs-deprecated claims, invented APIs and commands, and changes listed under the wrong version were corrected or deleted, and missing breaking changes were added. Examples:
  - v19→v20 wrongly said Karma, View Engine and `@angular/upgrade` were removed.
  - v20→v21 gave the wrong TypeScript range and used a non-existent `karma-to-vitest` schematic and an invented Signal Forms API.
  - Class-based guards were marked "removed".
  - `ComponentFactoryResolver` was listed as removed in v15; it was removed in v22.
  - RxJS 7 was called "mandatory" for v14.
  - `@angular/http` was called removed in v6 (deprecated in v5, removed in v8). Protractor and `@angular/flex-layout` were called removed in v15 (Protractor support ended in v19; flex-layout is unmaintained, not removed).
  - RxJS 7 was called required for v17 (v17 still accepts RxJS 6.5.3+).
  - Invented content such as `npx rxjs-tslint-rules --fix`, "partial compilation" in v11 and Material signal APIs in v19.
  - Client-specific code, counts and stale status headers were removed.

### Token efficiency
- Hooks are silent outside Angular projects, and the session context is at most 10 lines.
- Build, test and `ng update` output stays in `upgrade/logs/`, and only error digests (40 lines at most) reach the model.
- The orchestrator passes file paths instead of contents and acts on verdict lines.
- `/upgrade-status` runs on haiku, the ui-tester uses text snapshots, and the old per-edit `npx tsc` hook was removed.

## [1.0.0] — 2026-06-01

### Initial Release

**Agents (8)**
- `planner` — Upgrade path planning and roadmap generation (read-only)
- `scout` — Pre-upgrade intelligence scanner (read-only)
- `upgrader` — Core ng update executor with version-specific fixes
- `builder` — Build verification (library → app) with error reporting
- `fixer` — Targeted build error analysis and resolution
- `test-runner` — Unit test execution and result categorization
- `ui-tester` — Playwright-based browser smoke testing (on-demand)
- `verifier` — Final GO/NO-GO decision gate

**Commands (8)**
- `/upgrade-plan` — Generate full upgrade roadmap with effort estimates
- `/upgrade-to <VERSION>` — Full upgrade pipeline orchestration
- `/upgrade-mdc` — Angular 14→15 Material MDC migration (4 parallel workers)
- `/upgrade-fix` — Re-run build-fix-verify cycle
- `/upgrade-status` — Show upgrade progress dashboard
- `/upgrade-verify` — Re-run verification gate
- `/upgrade-controlflow` — Angular 17 control flow syntax migration
- `/test-ui` — On-demand Playwright browser smoke tests

**Skills**
- 18 version reference files (v2–v21) with breaking changes and migration patterns
- Material MDC CSS class mapping and Sass theming migration
- RxJS 6→7 migration patterns

**Hooks (7)**
- `session-start` — Loads upgrade state into context
- `session-stop` — Saves session metadata and git state
- `pre-bash-guard` — Blocks dangerous commands (rm -rf, force push, etc.)
- `pre-edit-guard` — Protects state files and package-lock.json
- `post-bash-gate` — Auto-logs build failures as blockers
- `post-edit-typecheck` — Runs TypeScript check after .ts edits
- `subagent-log` — Audit trail for agent spawning

**Integrations**
- MCP: Context7 (live Angular docs), Playwright (UI testing), Fetch (changelogs)
- Agent Teams: parallel execution in tmux split panes

**Infrastructure**
- Interactive `install.js` for global or project-local installation
- JSON Schema for upgrade state file
- GitHub Actions CI for validation
- Comprehensive documentation (architecture, hooks reference, version matrix)

### Production-Tested
- Successfully upgraded a 142-component Angular 9.1→21 monorepo
- Zero regressions across 55 services, 46 modules, and 3 internal libraries
