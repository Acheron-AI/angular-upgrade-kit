# v5 → v6 Breaking Changes (⚠️ ERA TRANSITION)
> **Released**: v6 — May 2018 | **Era Transition**: Pre-CLI → Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=5.0-6.0&l=1
> **MILESTONE: `ng update` and `ng add` introduced in CLI 6. Use `ng update` from v6 onwards.**

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^8.9.0 (compiler-cli and platform-server require Node 8+) |
| TypeScript | ~2.7.2 (6.0); >=2.7.2 <3.0.0 (6.1) |
| RxJS | ^6.0.0 (with `rxjs-compat` bridge) |
| Angular CLI | ^6.0.0 |

## Upgrade Method
```bash
# 1. Update CLI globally and locally
npm install -g @angular/cli@6
npm install @angular/cli@6 --save-dev

# 2. Use ng update (new in CLI 6)
ng update @angular/cli @angular/core
ng update @angular/material   # if using Material (Material 6 ships ng update migrations)
```
- `ng update @angular/core` installs `rxjs-compat` (per the rxjs-tslint README) so RxJS 5-style code keeps working

## Breaking Changes

### CHANGED — Angular CLI Workspace Format
```
# BEFORE (v5)
.angular-cli.json     <- old format

# AFTER (v6)
angular.json          <- new workspace format
```
- Multiple projects (apps and libraries) per workspace, under `projects/`
- `ng eject` is temporarily disabled with the new format

### CHANGED — RxJS 5 → RxJS 6 (MAJOR)
```typescript
// BEFORE (RxJS 5) — imported from specific paths
import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/map';

// AFTER (RxJS 6) — imported from root
import { Observable, Subject } from 'rxjs';
import { map, filter, catchError } from 'rxjs/operators';

// BEFORE — chained operators
this.http.get(url).map(res => res).catch(err => ...)

// AFTER — pipe operators
this.http.get(url).pipe(
  map(res => res),
  catchError(err => ...)
)
```
- `rxjs-compat` keeps the old imports/operators working during migration
- Auto-migrate imports with rxjs-tslint (needs `rxjs@5` installed so TSLint finds types):
```bash
npm i -g rxjs-tslint
rxjs-5-to-6-migrate -p src/tsconfig.app.json
```
- Remove `rxjs-compat` once all imports are migrated

### REMOVED — `<template>` element
- `<template>` (deprecated in v4) is no longer supported; use `<ng-template>`. The `enableLegacyTemplate` compiler option has no effect.

### REMOVED — Animation symbols in `@angular/core`
- Animation functions can no longer be imported from `@angular/core`; import from `@angular/animations`

### CHANGED — `preserveWhitespaces` defaults to `false`
- Whitespace-only text nodes are removed from templates by default; set `preserveWhitespaces: true` if layout depends on them

### CHANGED — Forms
- `statusChanges` now emits `'PENDING'` when `markAsPending()` is called
- `ngModelChange` now fires after the control's value/validity is updated (previously before)

### NEW — Tree-shakable Providers
```typescript
@Injectable({ providedIn: 'root' })
export class MyService { }
// No need to add to providers array
```
- Optional; existing `providers` arrays still work

### NEW — `ng add` and `ng update` Commands
- `ng add <package>` runs the package's `ng-add` schematic (e.g. `ng add @angular/pwa`, `ng add @angular/material`)
- `ng update` applies dependency updates plus migration schematics

### NEW — Library Support
- `ng generate library my-lib` (built with ng-packagr); `ng generate application` for multiple apps

### NOTE — `@angular/http`
- Deprecated since v5 but still present in v6 (removed in v8); migrate to `@angular/common/http` (`HttpClientModule`)

## Verification Checklist
- [ ] `angular.json` exists (not `.angular-cli.json`)
- [ ] RxJS 6 imports: `import { ... } from 'rxjs'` and `'rxjs/operators'`
- [ ] `rxjs-compat` installed as bridge (remove later)
- [ ] No `<template>` elements; no animation imports from `@angular/core`
- [ ] Layout checked for `preserveWhitespaces` default change
- [ ] `ng version` shows CLI 6.x
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
