---
name: upgrade-to
description: Upgrade the Angular project by exactly one major version (e.g. 21 → 22) through the scout → upgrader → builder/fixer → test-runner → verifier subagent pipeline, and commit on GO.
argument-hint: <target-major> [--team]
disable-model-invocation: true
---

# Upgrade Angular to v$0

You are the **orchestrator**. You do not run `ng update`, read build logs, or fix code yourself. You run the preflight, delegate each phase to a subagent, route verdicts, and commit. This keeps your context small for the whole step.

Plugin paths (already resolved):
- State CLI: `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js"`
- References: `${CLAUDE_SKILL_DIR}/../angular-upgrade-kit/references/`

Subagent names are `angular-upgrade-kit:<name>` (in a manual `.claude/` install they are just `<name>`).

## 0. Preflight (main session, cheap checks only)

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" show`.
   - `{"exists":false}` → read `@angular/core` from `package.json` to get CURRENT, then run `... upgrade-state.js init <CURRENT> $0`.
2. Set TO = `$0` and FROM = TO − 1. The one exception: Angular has no v3, so TO = 4 means FROM = 2.
   - If state `current` ≠ FROM, STOP and tell the user which `/angular-upgrade-kit:upgrade-to <N>` to run first. Never skip a major.
   - If TO = 15, STOP: "v14→v15 is the Material MDC step. Run /angular-upgrade-kit:upgrade-mdc."
3. Set REF = `${CLAUDE_SKILL_DIR}/../angular-upgrade-kit/references/v{FROM}-to-v{TO}.md`. If that file does not exist, STOP: "Angular v{TO} is not covered by this kit yet." Do not improvise an upgrade without a reference file.
4. `git status --porcelain` must be empty. Otherwise STOP and ask the user to commit or stash.
   - If you are on `main`/`master`, create a branch: `git switch -c upgrade/v{FROM}-to-v{TO}`.
5. Run `... upgrade-state.js start {TO}`.

If `$1` is `--team`, follow **Team mode** at the end instead of section 1.

## 1. Pipeline (sequential subagents)

Give each subagent only: FROM, TO, REF (as a path), and the project root. Never paste file contents into a prompt. Each subagent ends with a **single verdict line** followed by at most 10 lines of summary. Act on the verdict; open a report file only when you need a detail for the user.

| # | Subagent | Prompt essentials | Verdict → next |
|---|----------|-------------------|----------------|
| 1 | `scout` | "TARGET={TO}, FROM={FROM}, REF={REF}. Read-only pre-upgrade scan." | `CLEAR` → 2 · `BLOCKED` → STOP (show blockers) · `UNKNOWN` → ask the user whether to proceed |
| 2 | `upgrader` | "FROM={FROM}, TO={TO}, REF={REF}. Scout report: upgrade/reports/scout-v{TO}.md." | `UPGRADE_APPLIED` → 3 · `UPGRADE_FAILED` → `... fail {TO}`, STOP |
| 3 | `builder` | "VERSION={TO}. Build libraries, then the app." | `BUILD_PASSED` → 4 · `BUILD_FAILED_*` → 3a |
| 3a | `fixer` | "VERSION={TO}, REF={REF}, cycle {n}/3. Errors: upgrade/reports/build-errors.md." | `FIXES_APPLIED` → run 3 again · `NEEDS_HUMAN` → STOP |
| 4 | `test-runner` | "VERSION={TO}." | any verdict → 5 |
| 5 | `verifier` | "FROM={FROM}, VERSION={TO}." | `GO` → 2 · `NO-GO` / `CONDITIONAL` → section 3 |

Rules:
- **Node.js.** If the scout reports that the active Node version does not satisfy v{TO}, STOP before step 2 and tell the user the exact `nvm use <version>` to run. You cannot switch Node for them.
- **Fix cycles.** At most 3 builder ↔ fixer cycles. After a build passes that had earlier failed, run `... upgrade-state.js resolve-blockers`.
- **No reruns.** Do not re-run a subagent for the same input. If one returns no verdict line, resume it once and ask for the verdict.

## 2. On GO

1. `git add -A && git commit -m "upgrade: angular {FROM} → {TO}"`
2. `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" complete {TO} --tests <count> --pass-rate <rate> --bundle <size>`. Take the values from the verifier summary.
3. Tell the user: "Upgraded to v{TO}." If state lists a next step, add "Next: /angular-upgrade-kit:upgrade-to {TO+1}. Start it in a fresh session (`/clear`) to keep token use low."

## 3. On NO-GO or CONDITIONAL

- `... upgrade-state.js fail {TO} --reason "<one line>"` (NO-GO only).
- Show the verifier's reasons and the path `upgrade/reports/verdict-v{TO}.md`.
- Suggest `/angular-upgrade-kit:upgrade-fix` after manual fixes. **Never commit on NO-GO.** On CONDITIONAL, commit only if the user explicitly says so.

## Team mode (`--team`, opt-in)

Agent Teams are experimental. They need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` and an interactive session; split panes need tmux, which on Windows means WSL. Every teammate is a full Claude session, so expect several times the tokens of the default pipeline. Use it only when the user wants to watch the agents live.

1. If the env var is not set, tell the user how to enable it and fall back to section 1.
2. Create a team. Spawn teammates from the agent definitions `scout`, `upgrader` and `builder`, giving each the same inputs as in section 1:
   - `scout` messages `upgrader` with its verdict.
   - `upgrader` waits for CLEAR, then messages `builder` with UPGRADE_APPLIED.
   - `builder` builds and tests, and uses the `fixer` agent definition for fixes.
3. When the builder reports, shut the team down. Then run the `verifier` subagent and continue with section 2 or 3.
