# How the Agents Work

Each agent is a Claude Code **subagent**: a markdown file in `agents/` whose frontmatter sets its tools, model, effort and turn cap. A subagent runs in its own context window and returns one final message to the orchestrating skill.

## Roster

| Agent | Model / effort | maxTurns | Writes | Verdict line |
|-------|----------------|----------|--------|--------------|
| planner | sonnet / medium | 30 | `upgrade/plan.md` | `PLAN_READY <n> steps` |
| scout | haiku / low | 30 | `reports/scout-v{V}.md` | `CLEAR` · `BLOCKED` · `UNKNOWN` |
| upgrader | sonnet / medium | 60 | source changes, `logs/upgrader-v{V}.md` | `UPGRADE_APPLIED` · `UPGRADE_FAILED <why>` |
| builder | haiku / low | 20 | `reports/build-v{V}.md`, `reports/build-errors.md` | `BUILD_PASSED` · `BUILD_FAILED_LIB <name>` · `BUILD_FAILED_APP` |
| fixer | **opus / high** | 80 | source fixes, `logs/fixer-v{V}.md`, `reports/manual-fixes.md` | `FIXES_APPLIED <n>` · `NEEDS_HUMAN` |
| test-runner | haiku / low | 20 | `reports/tests-v{V}.md` | `TESTS_PASSED` · `TESTS_PARTIAL` · `TESTS_FAILED` |
| verifier | sonnet / medium | 15 | `reports/verdict-v{V}.md` | `GO` · `NO-GO` · `CONDITIONAL` |
| ui-tester | sonnet / low | 40 | `reports/ui-smoke-v{V}.md` | `UI_PASSED` · `UI_DEGRADED` · `UI_BROKEN` |

## The verdict contract

Every agent's final message has a fixed shape:
- **Line 1** is the verdict token from the table above.
- **Then at most about 10 lines**: counts, key findings, and the report path.

The orchestrator branches on line 1 alone. It opens a report file only when it needs a detail for the user. This is what keeps a 12-version journey affordable: the main session never holds build logs, diffs, or other agents' reasoning.

## Why these models

- **haiku** is for the scout, builder and test-runner. They run commands, grep, count and summarise, and the reference file tells them exactly what to look for.
- **sonnet** is for the planner, upgrader, verifier and ui-tester. They follow a written procedure with some judgment: applying documented BEFORE/AFTER fixes, weighing GO/NO-GO, reading UI snapshots.
- **opus** is for the fixer. Build errors after a major upgrade cascade, and finding the one root cause behind 40 errors is a reasoning problem. A correct first fix avoids extra build cycles, and each cycle costs more than the price gap between models.
- **fable** is not used by default. It costs about twice as much as Opus. If the fixer returns `NEEDS_HUMAN` on a hard step, you can re-run it with that model as a manual escalation.

Aliases always resolve to the newest model in each family. Overrides:

| Goal | Setting |
|------|---------|
| Everything on one model | `CLAUDE_CODE_SUBAGENT_MODEL=sonnet` + `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` |
| Lower or raise effort everywhere | `CLAUDE_CODE_EFFORT_LEVEL=low` / `high` |
| Change a single agent | Edit its `model:` / `effort:` frontmatter |

## Team mode (`/angular-upgrade-kit:upgrade-to <V> --team`)

This is an opt-in. It spawns `scout`, `upgrader` and `builder` as teammates of an experimental Agent Team. They message each other directly (scout → upgrader: CLEAR; upgrader → builder: UPGRADE_APPLIED), and with tmux or iTerm2 each one appears in its own pane.

Requirements and trade-offs:
- `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`
- an interactive session
- several times the tokens of the default pipeline
- the same GO/NO-GO gate and commit logic afterwards

## Context isolation and safety

- Subagents do not see the conversation, only the prompt the orchestrator gives them: FROM, TO, the reference path and the project root.
- Hooks apply inside subagents too, so the bash and edit guards protect every agent.
- No agent can edit `upgrade/state.json`. The orchestrator changes it through `scripts/upgrade-state.js`.
