# v7 → v8 Breaking Changes (Era 2: Early CLI)
> **Released**: v8 — May 2019 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=7.0-8.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^10.9.0 |
| TypeScript | ~3.4.2 (8.2: >=3.4.2 <3.6.0) |
| RxJS | ^6.4.0 |

## ng update Commands
```bash
ng update @angular/cli@8 @angular/core@8
ng update @angular/cdk@8 @angular/material@8  # if using Material
```

## Breaking Changes

### CHANGED — Lazy Loading Syntax (⚠️ IMPORTANT)
```typescript
// BEFORE (v7) — string-based lazy loading
const routes: Routes = [
  { path: 'admin', loadChildren: './admin/admin.module#AdminModule' }
];

// AFTER (v8) — dynamic import syntax
const routes: Routes = [
  { path: 'admin', loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule) }
];
```
- The string form is deprecated in v8; `ng update` migrates it automatically
- The update guide requires dynamic imports by v9 (Ivy); the string API itself was removed in v13

### NEW — Ivy Renderer (Preview — Opt-in)
- Ivy can be enabled in `tsconfig.app.json`:
```json
{
  "angularCompilerOptions": {
    "enableIvy": true
  }
}
```
- Ivy is a preview in v8 — do not enable it for production
- Ivy becomes the default in v9

### NEW — Differential Loading
- CLI automatically builds two bundles: ES2015 (modern) and ES5 (legacy)
- Reduces bundle size for modern browsers
- Controlled by the `browserslist` file; opt out by setting `target` back to `es5` in `tsconfig.json`

### NEW — Web Workers
```bash
ng generate web-worker my-worker
```

### CHANGED — `ViewChild` / `ContentChild` static flag
```typescript
// BEFORE (v7) — compiler decided the timing
@ViewChild('myRef') myRef: ElementRef;

// AFTER (v8) — flag is required
@ViewChild('myRef', { static: true }) myRef: ElementRef;   // resolved before change detection (available in ngOnInit)
@ViewChild('myRef', { static: false }) myRef: ElementRef;  // resolved after change detection
```
- `ng update` adds the flag automatically; it errs on the side of `static: true` for compatibility, so review each result
- `@ViewChildren` / `@ContentChildren` are always dynamic and unaffected

### REMOVED — `@angular/http`
- Use `@angular/common/http` (`HttpClient`)

### CHANGED — Sass
- The CLI uses `sass` (dart-sass) instead of `node-sass`; to keep the old one: `npm install node-sass --save-dev`

### DEPRECATED — `@angular/platform-webworker`
- Removed in v11

### CHANGED — TypeScript
- TypeScript 3.1/3.2/3.3 no longer supported; use `typescript@~3.4.2`

## Verification Checklist
- [ ] No string-based `loadChildren` (use dynamic imports)
- [ ] All `@ViewChild` / `@ContentChild` have `{ static: true/false }`
- [ ] Node.js is ^10.9.0
- [ ] TypeScript is ~3.4.x
- [ ] No `@angular/http` imports
- [ ] `browserslist` file exists for differential loading
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
