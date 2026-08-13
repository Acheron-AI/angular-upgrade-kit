---
description: Re-run the build-fix-verify cycle for the current upgrade step
---

Re-run the build-fix-verify cycle for the current upgrade step.

Use this after /upgrade-to stopped at NO-GO and you have done some manual fixes.

1. Read `angular.json` to detect all libraries and the application project
2. Use **builder** subagent to build all libraries then the app
3. If build fails, use **fixer** subagent, then re-run builder. Up to 3 cycles.
4. If build passes, run **test-runner** and **ui-tester** in parallel
5. Use **verifier** for GO/NO-GO
6. If GO, commit and update state
