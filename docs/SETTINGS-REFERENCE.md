# Settings Reference

The plugin ships three kinds of configuration. Claude Code loads them automatically when the plugin is installed; nothing has to be merged by hand.

| File | Loaded as | Purpose |
|------|-----------|---------|
| `hooks/hooks.json` | Plugin hooks | Safety guards, build gate, state context, audit log |
| `.mcp.json` | Plugin MCP servers | Angular CLI MCP (version-aware docs and best practices) |
| `agents/*.md` frontmatter | Subagent config | Model, effort and turn limits per agent |

> Manual installs (`node scripts/install.js --project .`) convert `hooks/hooks.json` into `.claude/settings.json` entries and rewrite `${CLAUDE_PLUGIN_ROOT}` to the install folder.

## hooks/hooks.json

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": "node \"${CLAUDE_PLUGIN_ROOT}/hooks/pre-bash-guard.js\"", "timeout": 10 }
        ]
      }
    ]
  }
}
```

Each event holds matcher groups, and each group holds handler objects. `timeout` is in seconds. `${CLAUDE_PLUGIN_ROOT}` is quoted because the path may contain spaces.

### Hook events

| Event | Matcher | Script | Effect |
|-------|---------|--------|--------|
| `SessionStart` | `startup\|resume\|clear\|compact` | session-start.js | Adds ≤10 lines of upgrade status to context (only in Angular projects) |
| `SessionEnd` | — | session-end.js | Stamps branch/commit into `upgrade/state.json` (fast: SessionEnd hooks share a 1.5 s budget) |
| `PreToolUse` | `Bash` | pre-bash-guard.js | Blocks destructive commands; warns on risky ones; audit log |
| `PreToolUse` | `Edit\|Write` | pre-edit-guard.js | Blocks edits to lockfiles, `.git/`, `node_modules/`, state and audit files |
| `PostToolUse` | `Bash` | post-bash-gate.js | Flags a test-count regression against the baseline |
| `PostToolUseFailure` | `Bash` | post-bash-gate.js | Failed `ng build/test/lint` → blocker in state + error digest |
| `PostToolUse` | `Edit\|Write` | post-edit-guard.js | Flags newly added `@ts-ignore`, `as any`, `$any()` |
| `SubagentStart` / `SubagentStop` | — | subagent-log.js | Async audit line per agent run |

A failed Bash command fires **`PostToolUseFailure`**, not `PostToolUse`, so the build gate listens on both.

### How hooks talk to Claude

| Hook output | What Claude sees |
|-------------|------------------|
| exit 0, no output | Nothing; the action proceeds |
| exit 0 + `{"hookSpecificOutput": {"hookEventName": "...", "additionalContext": "..."}}` | The context text (used for warnings and session status) |
| exit 0 + `{"decision": "block", "reason": "..."}` (PostToolUse) | The reason, next to the tool result |
| exit 2 + stderr | stderr; PreToolUse calls are blocked |
| stderr with exit 0 | **Nothing**: Claude never sees it |

## .mcp.json

```json
{
  "mcpServers": {
    "angular-cli": {
      "command": "npx",
      "args": ["-y", "@angular/cli@latest", "mcp", "--read-only"]
    }
  }
}
```

| Server | Default | Purpose |
|--------|---------|---------|
| `angular-cli` | On, read-only | `search_documentation`, `get_best_practices` (version-aware), `list_projects`, `onpush_zoneless_migration` |

`@latest` is pinned on purpose. Inside an old project, plain `npx @angular/cli` would resolve to the project's own CLI (for example v9), which has no `mcp` command. The latest CLI needs Node ≥ 22.22. When an older Node is active, the server simply fails to start, and the upgrade pipeline still works without it.

### Optional servers (opt-in, not shipped)

They are left out on purpose: every server in `.mcp.json` starts in every session.

```bash
# Browser smoke tests for /test-ui
claude mcp add playwright -- npx @playwright/mcp@latest

# Third-party library docs (NgRx, PrimeNG, ...)
claude mcp add context7 -- npx -y @upstash/context7-mcp@latest
```

Disable any server for a session with `/mcp`.

## Environment variables

| Variable | Effect |
|----------|--------|
| `CLAUDE_CODE_SUBAGENT_MODEL` | Model for subagents that set no `model` (all kit agents set one) |
| `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` | Overrides every agent's `model` field, e.g. to force everything onto `sonnet` |
| `CLAUDE_CODE_EFFORT_LEVEL` | Overrides every agent's `effort` |
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` | Required only for `/upgrade-to <V> --team` |

## Directory structure

```
your-project/
└── upgrade/
    ├── state.json              # Written only by scripts/upgrade-state.js and hooks
    ├── plan.md                 # /upgrade-plan
    ├── reports/
    │   ├── scout-v22.md        # Scout findings + CLEAR/BLOCKED
    │   ├── build-v22.md        # Build result + bundle size
    │   ├── tests-v22.md        # Test result
    │   ├── verdict-v22.md      # GO / NO-GO / CONDITIONAL
    │   ├── build-errors.md     # Error digests written by the build gate
    │   └── screenshots/        # /test-ui
    └── logs/
        ├── session-audit.jsonl # Every Bash command (pre-bash-guard)
        ├── agent-audit.jsonl   # Agent start/stop
        ├── session-log.jsonl   # Session end stamps
        └── build-*.log         # Full ng build/test output (never pasted into context)
```
