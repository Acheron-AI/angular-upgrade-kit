# Hooks Reference

Seven Node.js scripts, registered in `hooks/hooks.json`, using only Node built-ins. They run locally, make no network calls, and stay silent outside Angular projects wherever possible.

## Protocol (what Claude actually sees)

| Hook result | Effect |
|-------------|--------|
| exit 0, no stdout | Nothing; the action proceeds |
| exit 0 + `{"hookSpecificOutput":{"hookEventName":…,"additionalContext":…}}` | The text is added to Claude's context |
| exit 0 + `{"decision":"block","reason":…}` (PostToolUse) | The reason is shown next to the tool result |
| exit 2 + stderr | PreToolUse: the call is blocked. Post events: stderr is shown to Claude |
| stderr with exit 0 | **Ignored.** Claude never sees it |

Every script reads its payload with `hooks/lib/io.js` (`fs.readFileSync(0)`, which works on Windows, macOS and Linux) and resolves paths from `CLAUDE_PROJECT_DIR`.

## Scripts

### session-start.js — `SessionStart` (startup | resume | clear | compact)
- Not an Angular project: no output, so zero tokens.
- Angular, no upgrade in progress: one line, with the version and a pointer to `/upgrade-plan`.
- Upgrade in progress: up to 10 lines covering project, versions, steps done, open blockers (3 at most) and the next command.

### session-end.js — `SessionEnd`
- Writes `lastSessionEnd`, `lastBranch` and `lastCommit` into `upgrade/state.json` and appends to `upgrade/logs/session-log.jsonl`.
- Makes two `git` calls with a 400 ms timeout each, because SessionEnd hooks share a 1.5 s budget. It shows no notifications.

### pre-bash-guard.js — `PreToolUse` · `Bash`
| Blocked (exit 2) | Why |
|------------------|-----|
| `rm -rf <anything but node_modules, dist, .angular/cache, coverage, tmp, out-tsc, upgrade/logs, upgrade/reports>` | Unrecoverable deletes |
| `git reset --hard` | Discards upgrade work |
| `git push --force` / `-f` (`--force-with-lease` is allowed) | Upgrade branches are append-only |
| `git clean -f…` | Deletes untracked reports and plans |
| Writing into `node_modules/` | Fix the dependency instead |

These are warnings only, sent as `additionalContext`, and the command still runs:
- runtime `npm install` outside `ng update`
- `ng build|test … | tee` (this hides the exit code and floods context)
- `--legacy-peer-deps`

Every command is also appended to `upgrade/logs/session-audit.jsonl`.

### pre-edit-guard.js — `PreToolUse` · `Edit|Write`
Blocks edits to:
- lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`)
- `.git/` and `node_modules/`
- `upgrade/state.json`
- `upgrade/logs/*.jsonl`

Windows backslash paths are normalised. The block message points to `scripts/upgrade-state.js`.

### post-bash-gate.js — `PostToolUseFailure` and `PostToolUse` · `Bash`
- **On failure** of `ng build|test|lint`, which arrives as `PostToolUseFailure` because failed Bash calls never reach `PostToolUse`:
  1. Reads the command's output, or the log file it was redirected to.
  2. Keeps at most 40 de-duplicated error lines (TS/NG codes, `✘ [ERROR]`, …).
  3. Records a blocker in `upgrade/state.json` and appends the digest to `upgrade/reports/build-errors.md`.
  4. Exits 2, so the first 15 error lines reach Claude.
- **On success** of `ng test`: compares the Karma, Vitest or Jest test count with `baseline.testCount`. If the count dropped, it returns `decision: block` with a "TEST REGRESSION" reason.

### post-edit-guard.js — `PostToolUse` · `Edit|Write`
- Counts error suppressions **added** by an edit (new text minus old text): `@ts-ignore`, `@ts-nocheck`, a bare `@ts-expect-error`, `as any`, `$any(`, and `eslint-disable … no-explicit-any`.
- For a whole-file `Write`, only `@ts-nocheck` is checked.
- If any were added, it returns `decision: block` with the rule.
- It is a pure string check: no `tsc` process, and only milliseconds per edit.

### subagent-log.js — `SubagentStart` / `SubagentStop` (async)
Appends `{ts, event, agent_type, agent_id, session_id}` to `upgrade/logs/agent-audit.jsonl`. It runs in the background and never delays an agent.

## Testing

```bash
node --test tests/hooks.test.js        # every hook + the state CLI, on a temp project
node scripts/validate-plugin.js        # hooks.json, frontmatter, links, MCP fields
claude plugin validate . --strict      # Claude Code's own manifest checks
```
