# v8 → v9 Breaking Changes (⚠️ IVY BECOMES DEFAULT)
> **Released**: v9 — February 2020 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=8.0-9.0&l=1
> **🎉 MILESTONE: Ivy rendering engine becomes the DEFAULT**

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^10.13.0 \|\| ^12.11.0 |
| TypeScript | >=3.6.0 <3.8.0 (9.1: <3.9.0) |
| RxJS | ^6.5.3 |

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
- `ngcc` (Angular Compatibility Compiler) converts View Engine libraries for Ivy; the CLI runs it during builds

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
- `TestBed.get()` still works but is deprecated; `TestBed.inject()` is type-safe

### CHANGED — `@ViewChild` Static Resolution
- In v9 the `static` flag became optional and defaults to `false`; the v9 migration removes redundant `{ static: false }`
- Keep `{ static: true }` where needed
```typescript
// v8 (explicit)
@ViewChild('ref', { static: false }) ref: ElementRef;

// v9 (simplified — static: false is the default)
@ViewChild('ref') ref: ElementRef;
```

### CHANGED — Lazy Loading
- The update guide requires dynamic imports (string `loadChildren` deprecated in v8, migrated by `ng update`); the string API itself was removed in v13
- Use: `loadChildren: () => import('...').then(m => m.Module)`

### CHANGED — Angular Forms
- `<ngForm>` can no longer be used as an element selector; use `<ng-form>`
- `FormsModule.withConfig` and `NgFormSelectorWarning` removed

### CHANGED — Removed core APIs and Hammer
- `Renderer`, `RenderComponentType`, `RootRenderer` removed (use `Renderer2`, `RendererType2`, `RendererFactory2`)
- `versionedFiles` removed from `ngsw-config.json` (use `files`)
- With Ivy, Hammer providers are no longer included by default; import `HammerModule` in the root module if you use it
- `tslib` is now a peerDependency (non-CLI users must install it)

### CHANGED — i18n with Ivy
- Apps using Angular i18n need `@angular/localize` (global `$localize`)
```bash
ng add @angular/localize
```

### CHANGED — TypeScript
- TypeScript 3.4 and 3.5 no longer supported; use 3.6 or 3.7
- `tsconfig.app.json` now limits compiled files; add files such as `typings.d.ts` manually if needed

### CHANGED — `entryComponents`
- With Ivy, `entryComponents` and `ANALYZE_FOR_ENTRY_COMPONENTS` are no longer required in applications (keep them in libraries consumed by View Engine apps)

### CHANGED — `ModuleWithProviders`
- Library authors: methods like `forRoot()` must specify the generic type (`ModuleWithProviders<MyModule>`); becomes mandatory in v10

## Verification Checklist
- [ ] Ivy is enabled (no `"enableIvy": false` in tsconfig)
- [ ] AOT compilation works for `ng build` (not just `--prod`)
- [ ] No string-based `loadChildren` (migrated by `ng update`)
- [ ] No `TestBed.get()` (use `TestBed.inject()`)
- [ ] Third-party libraries work with Ivy (check ngcc output)
- [ ] App builds: `ng build`
- [ ] Tests pass: `ng test`
