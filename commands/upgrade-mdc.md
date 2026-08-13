---
description: Execute the Angular 15 Material MDC upgrade using Agent Teams with 4 parallel workers
---

Execute the Angular 15 Material MDC upgrade using Agent Teams with 4 parallel workers.

Read `package.json` to get the project name and verify current Angular version is 14.
If not v14, tell user to run /upgrade-to for missing versions first.

Read `angular.json` to detect all project entries, libraries, and their paths.

## Phase 1: Core Upgrade (main session — sequential)
1. If monorepo: update all library peerDependencies to ^15.0.0
2. npx ng update @angular/core@15 @angular/cli@15 --allow-dirty --force
3. npx ng update @angular/cdk@15 @angular/material@15 --allow-dirty --force
4. ng generate @angular/material:mdc-migration (accept all defaults)
5. Do NOT build yet.

## Phase 2: Parallel Fixes — Agent Team "mdc-upgrade"

Spawn 4 teammates. All work on DIFFERENT file types so no conflicts.

**Teammate: @sass-rewriter**
"Rewrite Angular Material Sass theming for v15.
Read the material-mdc skill file for exact new syntax.
Scan for all *.scss files containing `@import '@angular/material'` or `@import '~@angular/material'`.
For each found file:
  - Detect the existing primary/accent palette colors from the current theme definition
  - Rewrite from @import to @use syntax, preserving the detected colors
  - If palette cannot be detected, use Material's default indigo/pink palette and add a TODO comment
Keep all custom styles below the theme include.
When done, mark your task complete and message @main."

**Teammate: @css-migrator**
"Migrate all .mat-* CSS CLASS selectors to .mat-mdc-* in SCSS files.
Read the material-mdc skill file for the full mapping table.
ONLY change CLASS selectors (.mat-X), NOT element selectors (mat-X).
Scan all .scss files in src/ and any library source directories found in angular.json.
Flag ambiguous cases in upgrade/reports/css-manual-review.md.
When done, mark task complete and message @main with count of changes."

**Teammate: @flex-remover**
"Remove all fxLayout, fxFlex, fxLayoutAlign, fxLayoutGap attributes from HTML templates.
Replace with CSS flexbox equivalents (see the material-mdc skill file for mapping).
Scan ALL .html files in src/ and all library source directories.
When done, mark task complete and message @main with count."

**Teammate: @config-cleaner**
"Clean Angular config for v15:
- Delete e2e/ folder if it exists and remove e2e architect config from angular.json
- Verify angular.json build options valid for v15
- Check tsconfig.json settings
- Ensure import paths use @angular/material/ (no old deep imports)
When done, mark task complete and message @main."

Wait for all 4 teammates to complete. Watch their progress in tmux panes.

## Phase 3: Build and Fix (main session)
Shut down the team. Then:
1. Build all libraries detected in angular.json with --configuration production
2. If fails, use fixer subagent. Rebuild. Up to 5 cycles (v15 needs more).
3. Build application with --configuration production
4. Same fix cycle.
5. ng test --watch=false --browsers=ChromeHeadless

## Phase 4: Commit
If build + tests pass:
1. git add -A && git commit -m "upgrade: angular 14 → 15 (Material MDC)"
2. Update upgrade/state.json. /compact.
3. Tell user: "v15 complete. Run /upgrade-to 16 to continue."
