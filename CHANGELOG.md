# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] — 2026-05-11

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
