# v8 → v9 Breaking Changes (⚠️ IVY BECOMES DEFAULT)
> **Released**: v9 — February 2020 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=8.0-9.0&l=1
> **🎉 MILESTONE: Ivy rendering engine becomes the DEFAULT**

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^10.13.0 / ^12.11.1 |
| TypeScript | 3.6.5–3.7.7 |
| RxJS | ^6.5.0 |

## ng update Commands
```bash
ng update @angular/cli@9 @angular/core@9
ng update @angular/cdk@9 @angular/material@9  # if using Material
```

## Breaking Changes

### CHANGED — Ivy is Now Default (⚠️ MAJOR)
- Ivy rendering engine enabled by default for all projects
- View Engine still available via opt-out:
```json
// tsconfig.app.json — to opt OUT of Ivy (not recommended)
{
  "angularCompilerOptions": {
    "enableIvy": false
  }
}
```
- **Benefits**: Smaller bundles, faster builds, better debugging, improved stack traces
- **Risk**: Some third-party libraries may not be Ivy-compatible yet
- `ngcc` (Angular Compatibility Compiler) runs automatically to convert View Engine libraries

### CHANGED — AOT Compilation Default
- AOT is now **enabled by default** for `ng build`, `ng test`, and `ng serve`
- Previously only for `ng build --prod`
- May surface template errors that were hidden in JIT mode

### DEPRECATED — `TestBed.get()` → `TestBed.inject()`
```typescript
// BEFORE (v8)
const service = TestBed.get(MyService);

// AFTER (v9)
const service = TestBed.inject(MyService);
```
- `TestBed.get()` still works but is deprecated

### CHANGED — `@ViewChild` Static Resolution
- In v8, `{ static: false }` was the default (auto-added by migration)
- In v9, `{ static: false }` is the default so it can be **removed**
```typescript
// v8 (explicit)
@ViewChild('ref', { static: false }) ref: ElementRef;

// v9 (simplified — static: false is default)
@ViewChild('ref') ref: ElementRef;
```

### CHANGED — Lazy Loading
- `loadChildren` with string syntax fully removed
- Must use dynamic import: `loadChildren: () => import('...').then(m => m.Module)`

### CHANGED — Angular Forms
- `<input type="number">` now listens to `input` event instead of `change`

### CHANGED — i18n with Ivy
- New localization package: `@angular/localize`
```bash
ng add @angular/localize
```

### CHANGED — TypeScript Configuration
- `tsconfig.json` now uses `"module": "esnext"` for Ivy

### DEPRECATED — `entryComponents`
- With Ivy, `entryComponents` is no longer needed (lazy/dynamic components work automatically)
- Still allowed in v9 but unnecessary

## Verification Checklist
- [ ] Ivy is enabled (no `"enableIvy": false` in tsconfig)
- [ ] AOT compilation works for `ng build` (not just `--prod`)
- [ ] No string-based `loadChildren` (migration should have fixed in v8)
- [ ] No `TestBed.get()` (use `TestBed.inject()`)
- [ ] Third-party libraries work with Ivy (check ngcc output)
- [ ] App builds: `ng build`
- [ ] Tests pass: `ng test`
