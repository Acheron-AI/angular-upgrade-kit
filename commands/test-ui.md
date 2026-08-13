---
description: Run a Playwright browser smoke test on the current app
---

Run a Playwright browser smoke test on the current app.

This is ON-DEMAND — not part of the automatic upgrade pipeline.
Use this when you want to visually verify the app works after an upgrade.

First, enable the Playwright MCP if disabled:
Tell the user to enable it via: claude mcp enable playwright

Then use the ui-tester subagent to run the smoke tests.
The agent will start ng serve, open the browser, and test key flows.

Results go to upgrade/reports/ui-smoke.md with screenshots.
