---
name: upgrade-fix
description: Re-run the build → fix → test → verify cycle for the in-progress Angular upgrade step, after a NO-GO or after manual fixes.
disable-model-invocation: true
---

# Re-run build / fix / verify for the current step

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" show`. TO is the target of the in-progress or failed step. FROM is TO − 1, except that TO = 4 means FROM = 2.
2. Set REF = `${CLAUDE_SKILL_DIR}/../angular-upgrade-kit/references/v{FROM}-to-v{TO}.md`.
3. Run the build loop with at most 3 cycles:
   - `angular-upgrade-kit:builder`: "VERSION={TO}". If `BUILD_PASSED`, go to step 4.
   - `angular-upgrade-kit:fixer`: "VERSION={TO}, REF={REF}, cycle n/3". Then run the builder again.
   - If the build passes after an earlier failure, run `... upgrade-state.js resolve-blockers`.
4. Run `angular-upgrade-kit:test-runner` with "VERSION={TO}".
5. Run `angular-upgrade-kit:verifier` with "FROM={FROM}, VERSION={TO}".
6. On **GO**:
   - `git add -A && git commit -m "upgrade: angular {FROM} → {TO}"`
   - `... upgrade-state.js complete {TO} ...`
7. On **NO-GO**, show the reasons from `upgrade/reports/verdict-v{TO}.md`. Do not commit.

Keep your own context small. Act on each agent's verdict line, and do not read the logs yourself.
