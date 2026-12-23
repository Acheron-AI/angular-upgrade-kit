# v9 → v10 Breaking Changes (Era 2: Early CLI)
> **Released**: v10 — June 2020 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=9.0-10.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^10.13.0 \|\| ^12.11.0 |
| TypeScript | ~3.9.0 (10.1+: >=3.9.0 <4.1.0) |
| RxJS | ^6.5.3 |

## ng update Commands
```bash
ng update @angular/cli@10 @angular/core@10
ng update @angular/cdk@10 @angular/material@10  # if using Material
```

## Breaking Changes

### DEPRECATED — IE 9/10 / IE Mobile Support
- Deprecated in v10 (removed in v11); IE 11 remains supported
- `browserslist` is renamed `.browserslistrc` (migrated by `ng update`)

### CHANGED — Stricter Settings (Optional)
- `ng new --strict` is new: strict TypeScript, strict template type checking, ~75% smaller default bundle budgets, lint rules against `any`, side-effect-free app
- Optional; not applied to existing projects

### CHANGED — Angular Material
- New date range picker (`mat-date-range-input`, `mat-date-range-picker`)
- Previously deprecated APIs removed, e.g. Hammer (`GestureConfig`, `MAT_HAMMER_OPTIONS`), `MatButtonToggleGroupMultiple`, `CdkDropList.start/drop/enter/exit/getItemIndex`
- `node-sass` support deprecated in favour of `sass`

### CHANGED — TypeScript 3.9
- TypeScript 3.6, 3.7 and 3.8 no longer supported
- `typescript@~3.9.0`

### CHANGED — `ModuleWithProviders` Type
```typescript
// BEFORE (v9) — generic type optional
static forRoot(): ModuleWithProviders { }

// AFTER (v10) — generic type REQUIRED
static forRoot(): ModuleWithProviders<MyModule> { }
```
- A v10 migration fixes application code; libraries must be fixed by their authors (View Engine builds error with TS2314)

### CHANGED — Undecorated Classes
- Classes that use Angular features without an Angular decorator are no longer supported; `ng update` migrates them

### CHANGED — Forms, Router, Packaging
- `<input type="number">` no longer listens to `change`, only `input` (update tests that fire `change`)
- `minLength`/`maxLength` validators only validate values that have a numeric `length`
- Resolvers returning `EMPTY` cancel navigation
- Service worker ignores `Vary` headers
- `esm5`/`fesm5` bundles and jsdoc comments no longer shipped in Angular npm packages
- Unknown-element warnings are now logged as errors

### WARNING — CommonJS Imports
- Build warns about CommonJS/AMD dependencies (optimization bailouts)

## Verification Checklist
- [ ] Browserslist file is `.browserslistrc`
- [ ] `ModuleWithProviders` has generic type parameter
- [ ] TypeScript is ~3.9.x
- [ ] No classes using Angular features without a decorator
- [ ] No CommonJS warnings for Angular dependencies
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
