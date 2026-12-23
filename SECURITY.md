# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this plugin, please report it responsibly:

**Email**: tenshkumar.k@acheron-tech.com

**Do NOT** open a public GitHub issue for security vulnerabilities.

We will acknowledge receipt within 48 hours and provide a timeline for resolution.

## What This Plugin Does With Your Data

### Hooks — Local Only, No External Calls

All 7 hooks in this plugin run **locally on your machine**. They:

1. **Read from stdin** — Claude Code's hook protocol sends a JSON payload via stdin containing:
   - `tool_input`: The command/file path being used
   - `tool_response`: The output of the command (for post-hooks)
   - `agent_type`, `agent_id`, `session_id`: Agent metadata (for subagent hooks)

2. **Write to local files** — Hooks write only to:
   - `upgrade/state.json` — Upgrade progress tracking
   - `upgrade/logs/*.jsonl` — Audit trail of commands and agent activity
   - `upgrade/reports/*.md` — Build/test reports

3. **Never make external network calls** — No API calls, no telemetry, no analytics.

4. **Never read credentials** — Hooks do not access environment variables beyond `CLAUDE_PROJECT_DIR` and `CLAUDE_PLUGIN_ROOT`.

### MCP Servers — Optional, External

The plugin ships **one** MCP server (`.mcp.json`). It makes external calls:

| Server | External Calls | Purpose |
|--------|---------------|---------|
| `angular-cli` | Yes — angular.dev docs search (runs with `--read-only`, so it cannot modify the workspace) | Version-aware Angular documentation and best practices |

Playwright and Context7 are **not** shipped; they are opt-in via `claude mcp add` (see docs/SETTINGS-REFERENCE.md).

### Exit Codes

Hooks use Claude Code's exit code protocol:
- `exit 0` — Allow the action. JSON on stdout (`hookSpecificOutput.additionalContext` or `decision`) is passed to Claude; stderr is ignored.
- `exit 2` — Block the action; stderr is shown to Claude.
- Any other exit code — Non-blocking error, shown only in verbose mode.

## Supported Versions

| Version | Supported |
|---------|-----------|
| 2.0.x   | ✅ Yes    |
| 1.0.x   | ❌ No — hooks were not loaded by current Claude Code |

## Dependencies

This plugin has **zero npm dependencies**. All hooks use Node.js built-in modules only (`fs`, `path`, `child_process`, `readline`).
