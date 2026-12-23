# Architecture

## Components

| Component | Location | Loaded by Claude Code as |
|-----------|----------|--------------------------|
| Manifest | `.claude-plugin/plugin.json` | Plugin metadata |
| Marketplace | `.claude-plugin/marketplace.json` | `/plugin marketplace add` |
| Subagents | `agents/*.md` | `angular-upgrade-kit:<name>` |
| Skills | `skills/*/SKILL.md` | `/angular-upgrade-kit:<name>`, plus model-invoked knowledge |
| Hooks | `hooks/hooks.json` → `hooks/*.js` | Lifecycle hooks |
| MCP | `.mcp.json` | `angular-cli` server |
| State CLI | `scripts/upgrade-state.js` | Called by skills via `${CLAUDE_PLUGIN_ROOT}` |

## Layers

```
┌──────────────────────────────────────────────────────────────┐
│ Skills (what the user runs)                                  │
│ upgrade-plan · upgrade-to · upgrade-mdc · upgrade-fix · ...  │
│ The main session orchestrates: preflight → delegate → commit │
├──────────────────────────────────────────────────────────────┤
│ Subagents (isolated context, one verdict line each)          │
│ planner · scout · upgrader · builder · fixer · test-runner   │
│ verifier · ui-tester                                         │
├──────────────────────────────────────────────────────────────┤
│ Knowledge                                                    │
│ references/vX-to-vY.md · compatibility.md · material-mdc ·   │
│ rxjs7 · Angular CLI MCP (search_documentation)               │
├──────────────────────────────────────────────────────────────┤
│ Deterministic guard rails (hooks, no LLM)                    │
│ pre-bash-guard · pre-edit-guard · post-bash-gate ·           │
│ post-edit-guard · session-start/end · subagent-log           │
├──────────────────────────────────────────────────────────────┤
│ State on disk                                                │
│ upgrade/state.json (scripts/upgrade-state.js only) ·         │
│ upgrade/reports/*.md · upgrade/logs/*                        │
└──────────────────────────────────────────────────────────────┘
```

## Why subagents rather than Agent Teams by default

| | Subagent pipeline (default) | Agent Team (`--team`) |
|---|---|---|
| Status | Stable | Experimental; needs `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` |
| Platforms | Any terminal or IDE, including Windows | Split panes need tmux or iTerm2 (on Windows: WSL) |
| Cost | Each agent returns only a summary | Every teammate is a full session; several times the tokens |
| Coordination | The orchestrator routes verdicts | Teammates message each other |
| Fit | The steps are strictly sequential anyway | Watching agents live, demos |

An upgrade step is a chain (scout → upgrade → build → fix → test → verify) with no useful parallelism. Teams add cost without saving time there. The only parallel phase, the four MDC workers in v15, uses parallel subagents.

## Data flow for one step

```
upgrade-to 22
  ├─ upgrade-state.js start 22
  ├─ scout       → upgrade/reports/scout-v22.md        → "CLEAR"
  ├─ upgrader    → upgrade/logs/ng-update-*-v22.log    → "UPGRADE_APPLIED"
  ├─ builder     → upgrade/logs/build-*.log
  │                upgrade/reports/build-v22.md        → "BUILD_FAILED_APP"
  │     └ hook post-bash-gate (PostToolUseFailure) → blocker in state.json + build-errors.md
  ├─ fixer       → upgrade/logs/fixer-v22.md           → "FIXES_APPLIED 4"
  ├─ builder     →                                     → "BUILD_PASSED"
  │     └ upgrade-state.js resolve-blockers
  ├─ test-runner → upgrade/reports/tests-v22.md        → "TESTS_PASSED"
  ├─ verifier    → upgrade/reports/verdict-v22.md      → "GO"
  └─ git commit + upgrade-state.js complete 22
```

## Token budget principles

1. **Right model per job.** Haiku scans and runs, Sonnet applies and judges, Opus only fixes.
2. **Files, not messages.** Agents pass report paths, never contents.
3. **Logs stay on disk.** Commands redirect to `upgrade/logs/`. Hooks and agents feed back at most about 40 error lines.
4. **One reference file per step.** The planner reads only the headings.
5. **Silent when irrelevant.** Hooks emit nothing outside Angular projects.
6. **Hard caps.** Every agent has `maxTurns`, and the fix loop runs at most 3 cycles (5 for MDC).
7. **Fresh session per version** (`/clear`). State is on disk, so nothing is lost.
