---
description: Show the current Angular upgrade progress
---

Show the current Angular upgrade progress.

1. Read `package.json` → extract project name and actual @angular/core version
2. Read `upgrade/state.json` if it exists
3. Display progress:

```
{PROJECT_NAME} Angular Upgrade
============================
 12 → 13 : {status}
 13 → 14 : {status}
 14 → 15 : {status}  (use /upgrade-mdc)
 15 → 16 : {status}
 16 → 17 : {status}  (use /upgrade-controlflow after)
 17 → 18 : {status}
 18 → 19 : {status}
 19 → 20 : {status}
 20 → 21 : {status}
============================
Current: v{actual from package.json}
Next: /upgrade-to {next pending}
```

4. If there are reports in upgrade/reports/, list the most recent
5. Show last bundle size and test count if available
6. Show any open blockers from state.json
