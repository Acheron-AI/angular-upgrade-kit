---
name: upgrade-controlflow
description: Migrate *ngIf / *ngFor / *ngSwitch templates to built-in @if / @for / @switch control flow (Angular 17+; the structural directives are deprecated since v20). Run after the core upgrade step is committed.
disable-model-invocation: true
---

# Control flow migration

Requires Angular ≥ 17 and a clean git tree. Commit this migration separately from the version upgrade.

1. Read `angular.json` and list each project's `sourceRoot`, covering both the app and the libraries.
2. For each sourceRoot, run:
   `npx ng generate @angular/core:control-flow-migration --path={SOURCE_ROOT}`
3. Count what is left with `grep -rlE "\*ngIf|\*ngFor|\*ngSwitch" --include="*.html" --include="*.ts" {SOURCE_ROOTS} | wc -l`. Leftovers are usually inline templates or dynamic `ng-template` refs.
4. If anything is left, delegate the leftovers to `angular-upgrade-kit:fixer` with "Convert the remaining structural directives in these files to @if/@for/@switch: <file list>".
5. Audit `@for` tracking with one subagent: `angular-upgrade-kit:scout` with "Read-only: list @for blocks using `track $index` over arrays of objects that have an id".
   - Where an `id` exists, change `track $index` to `track item.id`.
   - Keep `track $index` for primitives.
6. Run `angular-upgrade-kit:builder`, then `angular-upgrade-kit:test-runner`, then `angular-upgrade-kit:verifier`.
7. On GO: `git add -A && git commit -m "refactor: migrate to built-in control flow"`.
