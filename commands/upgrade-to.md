---
description: Orchestrate a full Angular version upgrade to the specified version using Agent Teams
---

Orchestrate a full Angular version upgrade to v$ARGUMENTS using Agent Teams.

Read `package.json` to get the project name and current Angular version.
Read `upgrade/state.json` to confirm current version. If current is not exactly one below $ARGUMENTS, STOP and tell which version to run first.

If $ARGUMENTS is 15: STOP. Tell user "v15 is Material MDC. Run /upgrade-mdc instead."

## Detect Project Structure
- Read `angular.json` → identify all projects (libraries and apps)
- Check if `projects/` directory exists (monorepo detection)
- Find all library projects (projectType: "library") and note their names

## Agent Team: "angular-upgrade-v$ARGUMENTS"

Spawn these teammates. They will appear in tmux split panes so the user can watch all agents working simultaneously.

**Teammate: @scout**
"You are the pre-upgrade scout targeting Angular $ARGUMENTS.
Read the version reference skill file for v$ARGUMENTS breaking changes.
Read package.json for all dependencies.
If this is a monorepo, also read all projects/*/package.json.
Grep for patterns that break at v$ARGUMENTS (check the skill for what to scan).
Write findings to upgrade/reports/scout-v$ARGUMENTS.md with verdict CLEAR or BLOCKED.
Message @upgrader with your verdict and summary when done."

**Teammate: @upgrader**
"You are the upgrade executor. Wait for @scout to send CLEAR.
If BLOCKED, message @main with blockers and stop.
When CLEAR:
1. If monorepo: update all projects/*/package.json peerDependencies to ^$ARGUMENTS.0.0
2. npx ng update @angular/core@$ARGUMENTS @angular/cli@$ARGUMENTS --allow-dirty --force
3. npx ng update @angular/cdk@$ARGUMENTS @angular/material@$ARGUMENTS --allow-dirty --force (if Material is used)
4. Update ng-packagr if in devDependencies
5. Read the version reference skill file — apply ALL fixes listed
6. Message @builder with UPGRADE_APPLIED when done."

**Teammate: @builder**
"You are the build-fix-test agent. Wait for @upgrader to send UPGRADE_APPLIED.
Then:
1. Build all libraries first (detected from angular.json), then app
2. If fails: read errors, apply fixes (consult version reference skills), rebuild. Up to 3 cycles.
3. Build application with --configuration production
4. If fails: analyze, fix, rebuild. Up to 3 cycles.
5. If builds pass: ng test --watch=false --browsers=ChromeHeadless
6. Write build report to upgrade/reports/build-v$ARGUMENTS.md
7. Write test report to upgrade/reports/tests-v$ARGUMENTS.md
8. Message @main with BUILD_PASSED or BUILD_FAILED, test summary"

## Workflow Phases
Phase 0 (if tech debt exists): Main session fixes tech debt and commits
Phase 1 (now): All three teammates spawn in tmux panes. @scout starts immediately.
Phase 2 (after scout): @upgrader runs ng update after getting CLEAR from @scout.
Phase 3 (after upgrader): @builder builds, fixes, tests after getting UPGRADE_APPLIED.

Monitor their progress in the tmux panes. Route messages between them as needed.

## After Team Completes

Read all reports. Make GO/NO-GO decision.

If GO:
1. git add -A && git commit -m "upgrade: angular {current} → $ARGUMENTS"
2. Update upgrade/state.json: mark step completed with timestamp
3. Shut down all teammates. Clean up team.
4. /compact
5. Tell user: "Upgraded to v$ARGUMENTS. Run /upgrade-to {next} to continue."

If NO-GO: show reports, tell user what to fix, suggest /upgrade-fix.
