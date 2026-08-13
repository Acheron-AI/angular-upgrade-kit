---
description: Execute the Angular 17 control flow migration converting structural directives to built-in control flow
---

Execute the Angular 17 control flow migration after the core v17 upgrade.

This runs the automatic migration schematic that converts *ngIf, *ngFor, *ngSwitch to the new @if, @for, @switch syntax.

Read `angular.json` to detect all project paths (libraries and app).

1. For each library project found in angular.json:
   Run: `ng generate @angular/core:control-flow-migration --path={LIBRARY_PATH}`

2. For the main application:
   Run: `ng generate @angular/core:control-flow-migration --path=src`

3. Verify: `grep -r "\*ngIf\|\*ngFor\|\*ngSwitch" --include="*.html" src/ projects/` — should be zero results

4. If any remain, fix them manually using the new syntax.

5. Audit @for track expressions:
   Use a subagent to scan all `@for` blocks in HTML files.
   - Change `track $index` to `track item.id` where items have an `id` property
   - Keep `track $index` only for primitive arrays or when no unique key exists

6. Build and verify with **builder** subagent.
7. If build passes, run **test-runner** and **ui-tester** in parallel.
8. Use **verifier** for GO/NO-GO.
