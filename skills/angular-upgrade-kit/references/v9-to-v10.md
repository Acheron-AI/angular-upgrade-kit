# v9 → v10 Breaking Changes (Era 2: Early CLI)
> **Released**: v10 — June 2020 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=9.0-10.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^10.13.0 / ^12.11.1 |
| TypeScript | ~3.9.4 |
| RxJS | ^6.5.0 |

## ng update Commands
```bash
ng update @angular/cli@10 @angular/core@10
ng update @angular/cdk@10 @angular/material@10  # if using Material
```

## Breaking Changes

### REMOVED — IE 9/10 Support
- Internet Explorer 9 and 10 support removed
- IE 11 still supported (until v13)
- Update `.browserslistrc` to remove IE 9/10 entries

### CHANGED — Stricter Settings (Optional)
- `ng new` has new `--strict` flag for tighter TypeScript config
- Can be applied to existing projects:
```json
// tsconfig.json — strict options
{
  "compilerOptions": {
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### CHANGED — Angular Material
- `@angular/material` requires `@angular/cdk@10`
- New date range picker component added
- `MatDialogModule` — dialog content directives stricter

### CHANGED — TypeScript 3.9
- Some strict null checks may surface new errors
- `typescript@~3.9.4`

### CHANGED — `ModuleWithProviders` Type
```typescript
// BEFORE (v9) — generic type optional
static forRoot(): ModuleWithProviders { }

// AFTER (v10) — generic type REQUIRED
static forRoot(): ModuleWithProviders<MyModule> { }
```
- `ng update` schematics auto-fix this

### CHANGED — `tsconfig.json` Refactored
- New project structure uses `tsconfig.base.json` + `tsconfig.app.json` + `tsconfig.spec.json`
- `ng update @angular/cli@10` auto-migrates this

### WARNING — CommonJS Imports
- Build now warns about CommonJS/UMD dependencies
- These prevent tree-shaking and increase bundle size

## Verification Checklist
- [ ] No IE 9/10 entries in `.browserslistrc`
- [ ] `ModuleWithProviders` has generic type parameter
- [ ] TypeScript is ~3.9.x
- [ ] `tsconfig.base.json` exists (if migrated)
- [ ] No CommonJS warnings for Angular dependencies
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
