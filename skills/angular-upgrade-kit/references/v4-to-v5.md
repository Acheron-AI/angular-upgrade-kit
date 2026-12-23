# v4 → v5 Breaking Changes (Era 1: Pre-CLI)
> **Released**: v5 — November 2017 | **Era**: Pre-CLI (no `ng update`)
> **Official Guide**: https://angular.dev/update-guide?v=4.0-5.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^6.9.0 \|\| ^8.9.0 |
| TypeScript | ~2.4.2 (5.0–5.1); >=2.4.2 <2.7.0 (5.2) |
| RxJS | ^5.5.0 |

## Upgrade Method
⚠️ **No `ng update` available** — manually edit `package.json` dependency versions.

```bash
# 1. Update package.json — change all @angular/* to ^5.0.0
# 2. Update TypeScript to ~2.4.2
# 3. Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Breaking Changes

### DEPRECATED — `@angular/http` → `@angular/common/http`
```typescript
// BEFORE (v4)
import { Http, Response } from '@angular/http';
import { HttpModule } from '@angular/http';

// AFTER (v5)
import { HttpClient } from '@angular/common/http';
import { HttpClientModule } from '@angular/common/http';
```
- `HttpClient` returns typed responses (no more `.json()` calls)
- `HttpModule` → `HttpClientModule` in NgModule imports
- Old `@angular/http` still works in v5 but is deprecated (removed in v8)

### CHANGED — Internationalization (i18n) pipes use CLDR
- Date, number, currency and percent pipes now use CLDR data instead of the Intl API
- Only `en-US` locale data is bundled; if `LOCALE_ID` is another locale, import its data explicitly:
```typescript
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
registerLocaleData(localeFr);
```
- Output changes: e.g. `shortDate` is `8/15/17` (was `8/15/2017`); currency default is `symbol` (was `code`); `{{ 3.141592 | percent }}` gives `314%` (was `314.1592%`); date format `z` now outputs `GMT+1` and `Z` outputs `+0100` (use `ZZZZ` for `GMT+01:00`)
- Old pipes remain via `DeprecatedI18NPipesModule` (import after `CommonModule`; Intl polyfill still needed)

### CHANGED — RxJS Lettable/Pipeable Operators (Preview)
```typescript
// BEFORE — chained operators (still works in v5)
import 'rxjs/add/operator/map';
source.map(x => x * 2).filter(x => x > 5);

// AFTER — pipeable operators (recommended)
import { map, filter } from 'rxjs/operators';
source.pipe(map(x => x * 2), filter(x => x > 5));
```
- Pipeable operators (RxJS 5.5) are optional in v5
- Migrate now to ease the v6 / RxJS 6 transition

### REMOVED / CHANGED — Deprecated v4 APIs (selected)
- `OpaqueToken` removed → use `InjectionToken`
- `NgFor` class removed → `NgForOf` (`*ngFor` in templates is unaffected)
- `NgTemplateOutlet#ngOutletContext` removed → `ngTemplateOutletContext`
- `TrackByFn` removed → `TrackByFunction`
- `<template>` element: `enableLegacyTemplate` now defaults to `false`; use `<ng-template>` (removed in v6)
- `ReflectiveInjector` deprecated → `Injector.create`
- `platformXXXX()` now takes `StaticProvider[]`; `@angular/platform-server` now needs `@angular/platform-browser-dynamic` as a peer dependency
- New `@angular/service-worker` package introduced (opt-in)

## Verification Checklist
- [ ] App compiles with `ng build --prod` or `npm run build`
- [ ] No `import { Http } from '@angular/http'` (deprecated, still works)
- [ ] Locale data registered if using i18n pipes with a non-`en-US` locale
- [ ] No `OpaqueToken`, `NgFor` class, `TrackByFn`, `<template>` usage
- [ ] TypeScript version is 2.4.x (2.5/2.6 allowed on 5.1/5.2 per compatibility table)
- [ ] Tests pass
