---
name: upgrade-verify
description: Re-run only the GO/NO-GO verification gate for the current Angular upgrade step using the existing reports.
disable-model-invocation: true
---

# Re-run the verification gate

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" show`. TO is the in-progress step's target.
2. Delegate to `angular-upgrade-kit:verifier` with "FROM={TO−1}, VERSION={TO}. Use the existing reports in upgrade/reports/".
3. Show the verdict line and its reasons.
4. If the verdict is GO, offer to commit (`git add -A && git commit -m "upgrade: angular {FROM} → {TO}"`) and to mark the step complete. Do both only when the user confirms.
