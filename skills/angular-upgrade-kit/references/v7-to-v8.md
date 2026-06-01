# v7 → v8 Breaking Changes (Era 2: Early CLI)
> **Released**: v8 — May 2019 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=7.0-8.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^10.9.0 |
| TypeScript | ~3.4.5 |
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
- `ng update` schematics auto-migrate this
- The new syntax enables better IDE support and type checking

### NEW — Ivy Renderer (Preview — Opt-in)
- Ivy can be enabled in `tsconfig.app.json`:
```json
{
  "angularCompilerOptions": {
    "enableIvy": true
  }
}
```
- **DO NOT enable Ivy in v8** for production — it's experimental
- Wait for v9 where Ivy becomes default

### NEW — Differential Loading
- CLI automatically builds two bundles: ES2015 (modern) and ES5 (legacy)
- Reduces bundle size for modern browsers
- Controlled by `browserslist` file

### NEW — Web Workers
```bash
ng generate web-worker my-worker
```

### CHANGED — `ViewChild` / `ContentChild`
```typescript
// BEFORE (v7) — resolved timing was ambiguous
@ViewChild('myRef') myRef: ElementRef;

// AFTER (v8) — must specify when to resolve
@ViewChild('myRef', { static: true }) myRef: ElementRef;   // in ngOnInit
@ViewChild('myRef', { static: false }) myRef: ElementRef;  // in ngAfterViewInit
```
- `ng update` adds `{ static: false }` to all `@ViewChild` by default
- Change to `{ static: true }` where needed (when accessed in `ngOnInit`)

### CHANGED — Forms
- `AbstractControl.parent` is now nullable (may need `!` assertion)

### DEPRECATED — `@angular/platform-webworker`
- Will be removed in future versions

### CHANGED — TypeScript
- Upgrade to TypeScript 3.4
- `typescript@~3.4.5`

## Verification Checklist
- [ ] No string-based `loadChildren` (use dynamic imports)
- [ ] All `@ViewChild` / `@ContentChild` have `{ static: true/false }`
- [ ] Node.js is ^10.9.0 (v8 dropped)
- [ ] TypeScript is ~3.4.x
- [ ] `browserslist` file exists for differential loading
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
