---
name: upgrade-status
description: Show the Angular upgrade progress dashboard (steps done, current/next version, open blockers, last bundle size and test count).
disable-model-invocation: true
model: haiku
effort: low
allowed-tools: Read Glob Bash(node *) Bash(git log *)
---

# Upgrade status

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" show --full`.
   - If it returns `{"exists":false}`, read `@angular/core` from `package.json`, say "No upgrade in progress (Angular v{N}). Run /angular-upgrade-kit:upgrade-plan", and stop.
2. Print this dashboard from the state. Show only the steps that are in the state, in their order:

```
{projectName} — Angular upgrade
================================
 v21 → v22 : ✅ completed  (abc1234, 245 tests, 4.1MB)
 v22 → v23 : ⏳ pending
================================
Current: v{current}   Target: v{target}
Next:    /angular-upgrade-kit:upgrade-to {next}
```

   Status icons: ✅ completed, 🔄 in-progress, ❌ failed, ⏳ pending.
   - v14→v15: add "(use /angular-upgrade-kit:upgrade-mdc)".
   - v16→v17: add "(then /angular-upgrade-kit:upgrade-controlflow)".
3. If there are open blockers, list them, up to 5, with their timestamps.
4. List the 3 most recent files in `upgrade/reports/`. Do not open them.
