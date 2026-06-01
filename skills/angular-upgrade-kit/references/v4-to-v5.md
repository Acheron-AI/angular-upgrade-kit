# v4 → v5 Breaking Changes (Era 1: Pre-CLI)
> **Released**: v5 — November 2017 | **Era**: Pre-CLI (no `ng update`)
> **Official Guide**: https://angular.dev/update-guide?v=4.0-5.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^6.9.5 / ^8.9.4 |
| TypeScript | 2.4.2–2.5.3 |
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
- Old `@angular/http` still works in v5 but is deprecated

### NEW — Build Optimizer
- Enabled by default in production builds with CLI
- Reduces bundle size via tree-shaking
- Requires AOT compilation

### CHANGED — Internationalization (i18n)
- `i18n` pipes (date, number, currency) now use CLDR data
- May cause locale formatting differences
- Import locale data explicitly:
```typescript
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
registerLocaleData(localeFr);
```

### CHANGED — RxJS Lettable/Pipeable Operators (Preview)
```typescript
// BEFORE — chained operators (still works in v5)
import 'rxjs/add/operator/map';
source.map(x => x * 2).filter(x => x > 5);

// AFTER — pipeable operators (recommended)
import { map, filter } from 'rxjs/operators';
source.pipe(map(x => x * 2), filter(x => x > 5));
```
- Pipeable operators are optional in v5 (required in v6)
- Migrate now to ease v6 transition

### CHANGED — AOT Compilation
- AOT is now faster and recommended for production
- `preserveWhitespace` defaults to `false` in templates

### CHANGED — Service Worker
- `@angular/service-worker` package overhauled
- Old SW implementation incompatible

### CHANGED — Router
- `ActivatedRoute.params` and `queryParams` now return exact types

## Verification Checklist
- [ ] App compiles with `ng build --prod` or `npm run build`
- [ ] No `import { Http } from '@angular/http'` (deprecated, still works)
- [ ] Locale data registered if using i18n pipes
- [ ] TypeScript version is 2.4.x or 2.5.x
- [ ] Tests pass
