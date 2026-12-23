---
name: upgrade-mdc
description: Run the Angular 14 → 15 upgrade including the Angular Material MDC migration, using four parallel subagents for Sass theming, CSS selectors, flex-layout removal and config cleanup.
disable-model-invocation: true
---

# Angular 14 → 15 with Material MDC

The hardest step in the whole journey. The core upgrade runs in sequence, then the file-type-specific fixes run as **parallel subagents**. Each one owns different files, so they never conflict.

References:
- `${CLAUDE_SKILL_DIR}/../angular-upgrade-kit/references/v14-to-v15.md`
- `${CLAUDE_SKILL_DIR}/../material-mdc/SKILL.md`, the MDC class mapping and Sass theming patterns

## Phase 0: Preflight
- `node "${CLAUDE_PLUGIN_ROOT}/scripts/upgrade-state.js" show` must report current = 14. Otherwise STOP and name the missing step.
- `git status --porcelain` must be empty. Then run `... upgrade-state.js start 15`.

## Phase 1: Core upgrade (subagent `angular-upgrade-kit:upgrader`)
Prompt: "FROM=14, TO=15, REF=<v14-to-v15 path>.
Also run `npx ng generate @angular/material:mdc-migration` and accept the defaults.
Do NOT build."
Wait for `UPGRADE_APPLIED`.

## Phase 2: Parallel fixes
Launch all four in **one message**, so they run concurrently. Use the `general-purpose` agent and the model shown for each:

| Worker | Model | Prompt |
|--------|-------|--------|
| sass-rewriter | `sonnet` | "Rewrite Angular Material Sass theming for v15 using `@use '@angular/material' as mat`. Follow <material-mdc SKILL path>. Only touch `*.scss` files that import `@angular/material`. Preserve the detected primary/accent/warn palettes; if a palette is unclear, use indigo/pink and add `// TODO(mdc)`. End with a single line: `DONE <files changed>`." |
| css-migrator | `haiku` | "In `*.scss` files, rename `.mat-X` **class** selectors to `.mat-mdc-X` using the mapping table in <material-mdc SKILL path>. Never touch element selectors (`mat-X`). Do not touch files containing `@use '@angular/material'`, which the sass-rewriter owns. List ambiguous cases in upgrade/reports/css-manual-review.md. End with: `DONE <selectors changed>`." |
| flex-remover | `sonnet` | "Remove `@angular/flex-layout` attributes (fxLayout, fxFlex, fxLayoutAlign, fxLayoutGap, fxHide/fxShow) from `*.html` templates. Replace them with CSS flexbox classes as described in <material-mdc SKILL path>, putting new classes in each component's own stylesheet. End with: `DONE <attributes removed>`." |
| config-cleaner | `haiku` | "Touch only angular.json, tsconfig*.json and package.json. Remove the protractor e2e target and the `e2e/` folder if present, and drop `@angular/flex-layout` from package.json. Verify the v15 builder options. End with: `DONE`." |

## Phase 3: Build, fix and test
- Loop: `angular-upgrade-kit:builder` "VERSION=15" ↔ `angular-upgrade-kit:fixer` "VERSION=15, REF=..., cycle n/5". v15 is allowed 5 cycles.
- Then run `angular-upgrade-kit:test-runner` "VERSION=15" and `angular-upgrade-kit:verifier` "FROM=14, VERSION=15".
- Strongly suggest `/angular-upgrade-kit:test-ui` afterwards. MDC changes the visual density.

## Phase 4: Commit (GO only)
- `git add -A && git commit -m "upgrade: angular 14 → 15 (Material MDC)"`
- `... upgrade-state.js complete 15`
- Tell the user: "v15 complete. Next: /angular-upgrade-kit:upgrade-to 16 (in a fresh session)."
