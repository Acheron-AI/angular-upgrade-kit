---
description: Generate a complete upgrade roadmap from the current Angular version to the latest
---

Generate a complete upgrade roadmap from the current Angular version to the latest.

Read `package.json` to detect the current Angular version.
Use the **planner** subagent to analyze the full upgrade path.

The planner will:
1. Detect the current Angular version and era (Pre-CLI, Early CLI, or Modern)
2. Calculate every sequential step needed to reach the latest version
3. Identify hard stops (v5→v6 era transition, v14→v15 MDC, v16→v17 control flow)
4. Map Node.js version switches needed
5. Audit third-party dependencies for compatibility risks
6. Estimate effort per step (easy/medium/hard)
7. Write a complete roadmap to `upgrade/plan.md`

After the planner completes, display the summary:
- Total steps
- Estimated total effort
- Key risks and hard stops
- Recommended Node.js version management (nvm)

Then ask the user: "Ready to start? Run /upgrade-to {NEXT_VERSION} to begin."
