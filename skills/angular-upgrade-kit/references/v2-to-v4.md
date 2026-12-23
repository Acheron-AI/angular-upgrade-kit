# v2 → v4 Breaking Changes (Era 1: Pre-CLI)
> **Released**: v4 — March 2017 | **Era**: Pre-CLI (no `ng update`)
> **Note**: Angular skipped v3 to align with the Router package version (v4)

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^6.9.0 |
| TypeScript | >=2.1.6 <2.4.0 (4.0–4.1) |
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
- Install `@angular/animations` and import `BrowserAnimationsModule` (from `@angular/platform-browser/animations`) in the root NgModule; without it the app compiles but animations don't activate
- Imports from `@angular/core` are **deprecated** in v4 (removed in v6)

### DEPRECATED — `<template>` element
```html
<!-- BEFORE (v2) -->
<template ngFor let-item [ngForOf]="items">...</template>

<!-- AFTER (v4) -->
<ng-template ngFor let-item [ngForOf]="items">...</ng-template>
```
- `<template>` is deprecated in v4 (disabled by default in v5, removed in v6)

### CHANGED — Lifecycle hooks are interfaces
- Code that uses `extends OnInit` (instead of `implements OnInit`) no longer compiles

### NEW — `*ngIf; else` Syntax
```html
<div *ngIf="condition; else elseBlock">Content</div>
<ng-template #elseBlock>Else content</ng-template>
```

### CHANGED — Polyfill / TypeScript requirements
- `@angular/core` uses `WeakMap`; include a polyfill for browsers without it
- A definition of `Iterable<T>` is required: add `"es2015.iterable"` to `lib` in tsconfig.json
- Angular 4 supports only TypeScript 2.1+ (no TS 1.8)

### DEPRECATED — `OpaqueToken`
```typescript
// BEFORE
import { OpaqueToken } from '@angular/core';
const MY_TOKEN = new OpaqueToken('description');

// AFTER
import { InjectionToken } from '@angular/core';
const MY_TOKEN = new InjectionToken<string>('description');
```
- Deprecated in v4; removed in v5. Migrate now.

### DEPRECATED — `Renderer`
- `Renderer` is deprecated in favor of `Renderer2` (still usable in v4)

## Verification Checklist
- [ ] No `import { ... } from '@angular/core'` for animation APIs
- [ ] No `<template>` tags (use `<ng-template>`)
- [ ] No `OpaqueToken` usage (use `InjectionToken`; removed in v5)
- [ ] `BrowserAnimationsModule` imported in root module (if animations are used)
- [ ] `WeakMap` polyfill present for older browsers
- [ ] App compiles: `npm run build` or `ng build` (if CLI installed)
- [ ] App runs: `npm start` or `ng serve`
