---
name: test-ui
description: On-demand Playwright browser smoke test of the running Angular app (load, auth page, Material styling, console errors, routing). Not part of the automatic pipeline.
argument-hint: "[port] (default 4200)"
disable-model-invocation: true
---

# UI smoke test

1. Playwright MCP is opt-in and does not ship with the plugin. If no `mcp__playwright__*` tools are available, tell the user to run the line below and restart the session, then stop:
   ```bash
   claude mcp add playwright -- npx @playwright/mcp@latest
   ```
2. Read the current version from `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" show`, or from `package.json` if there is no state.
3. Delegate to `angular-upgrade-kit:ui-tester` with "VERSION={V}, PORT=$0" (use 4200 if no port was given).
4. Show its verdict line (`UI_PASSED` / `UI_DEGRADED` / `UI_BROKEN`) and the report path `upgrade/reports/ui-smoke-v{V}.md`.
