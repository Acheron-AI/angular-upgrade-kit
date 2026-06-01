# v2 → v4 Breaking Changes (Era 1: Pre-CLI)
> **Released**: v4 — March 2017 | **Era**: Pre-CLI (no `ng update`)
> **Note**: Angular skipped v3 to align with the Router package version (v4)

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^6.9.5 |
| TypeScript | ~2.2.2 |
| RxJS | ^5.0.1 |

## Upgrade Method
⚠️ **No `ng update` available** — manually edit `package.json` dependency versions.

```bash
# 1. Update package.json — change all @angular/* to ^4.0.0
# 2. Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json
# 3. Reinstall
npm install
```

## Breaking Changes

### MOVED — Animations Package
```typescript
// BEFORE (v2) — animations in @angular/core
import { trigger, state, style } from '@angular/core';

// AFTER (v4) — separate package
import { trigger, state, style } from '@angular/animations';
```
- Install: `npm install @angular/animations`
- Add `BrowserAnimationsModule` to root module imports

### CHANGED — Template Syntax
```html
<!-- BEFORE (v2) — template attribute -->
<template ngFor let-item [ngForOf]="items">...</template>

<!-- AFTER (v4) — ng-template -->
<ng-template ngFor let-item [ngForOf]="items">...</ng-template>
```
- `<template>` deprecated → use `<ng-template>`
- Angular CLI warnings will show for `<template>` usage

### CHANGED — Lifecycle Hooks
- `ngOnInit`, `ngOnDestroy`, etc. now require explicit interface implementation
```typescript
// Recommended (v4+)
export class MyComponent implements OnInit, OnDestroy {
  ngOnInit() { }
  ngOnDestroy() { }
}
```

### NEW — `*ngIf; else` Syntax
```html
<!-- NEW in v4 -->
<div *ngIf="condition; else elseBlock">Content</div>
<ng-template #elseBlock>Else content</ng-template>
```

### CHANGED — Router
- `RouterModule.forRoot()` now takes an optional `ExtraOptions` parameter
- `CanDeactivate` interface changed

### CHANGED — Forms
- `Validators.required` now considers empty strings as invalid (for strict mode)

### REMOVED — `OpaqueToken`
```typescript
// BEFORE
import { OpaqueToken } from '@angular/core';
const MY_TOKEN = new OpaqueToken('description');

// AFTER
import { InjectionToken } from '@angular/core';
const MY_TOKEN = new InjectionToken<string>('description');
```

## Verification Checklist
- [ ] No `import { ... } from '@angular/core'` for animation APIs
- [ ] No `<template>` tags (use `<ng-template>`)
- [ ] No `OpaqueToken` usage (use `InjectionToken`)
- [ ] `BrowserAnimationsModule` imported in root module
- [ ] App compiles: `npm run build` or `ng build` (if CLI installed)
- [ ] App runs: `npm start` or `ng serve`
