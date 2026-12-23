---
name: upgrade-plan
description: Generate a complete, read-only upgrade roadmap from the project's current Angular version to the latest release (steps, Node/TypeScript switches, hard stops, third-party risks) and initialise upgrade state.
argument-hint: "[target-major] (default: latest Angular release)"
disable-model-invocation: true
---

# Plan the Angular upgrade

1. Work out TARGET.
   - If `$0` is a number, TARGET = `$0`.
   - Otherwise run `npm view @angular/core dist-tags.latest` and take its major. Never assume a version from memory: Angular ships one major a year from v22 on.
2. Delegate to the **`angular-upgrade-kit:planner`** subagent with: "TARGET={TARGET}. References folder: `${CLAUDE_SKILL_DIR}/../angular-upgrade-kit/references/`. Write upgrade/plan.md."
3. When it returns, initialise state if none exists:
   `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" init <CURRENT> <TARGET>`
4. Show the user the planner's summary, which should be no more than 15 lines:
   - total steps and overall difficulty
   - hard stops (v5→v6, v14→v15 MDC, v21→v22 OnPush/TS 6, and others)
   - each Node.js switch, with the `nvm use` version
   - top third-party risks
   - any step whose reference file is missing, which means the kit does not cover that step yet
5. End with: "Start with /angular-upgrade-kit:upgrade-to {CURRENT+1}."
