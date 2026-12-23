# v6 → v7 Breaking Changes (Era 2: Early CLI)
> **Released**: v7 — October 2018 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=6.0-7.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^8.9.0 \|\| ^10.9.0 |
| TypeScript | ~3.1.3 (7.0–7.1); >=3.1.3 <3.3.0 (7.2) |
| RxJS | ^6.0.0 (core depends on RxJS 6.3) |

## ng update Commands
```bash
ng update @angular/cli@7 @angular/core@7
ng update @angular/cdk@7 @angular/material@7  # if using Material
```

## Breaking Changes

### NEW — CLI Prompts
- CLI 7 prompts interactively (Material's `ng add` prompts for HammerJS, theme and animations setup)
- `ng new --defaults` (CLI 7.0.1+) skips prompts

### NEW — CDK Virtual Scrolling and Drag and Drop
- `ScrollingModule` from `@angular/cdk/scrolling`; `DragDropModule` from `@angular/cdk/drag-drop`
- New features, no migration needed

### CHANGED — Angular Material 7
- `ng update @angular/material` (or `ng update @angular/cdk` for CDK-only projects) migrates automatically
- Breaking: deprecated `matRippleSpeedFactor` / `baseSpeedFactor` removed; `CdkConnectedOverlay.flexibleDiemsions` renamed to `flexibleDimensions`; `MatDrawerContent`/`MatSidenavContent` constructor signatures changed
- Elevation styles moved out of component stylesheets: without a theme mixin (e.g. `angular-material-theme`) components show no elevation shadows
- Deprecated (removal in v8): `SelectionModel.onChange` → `changed`; `ScrollDispatchModule` → `ScrollingModule`

### CHANGED — RxJS
- Remove `rxjs-compat` once all imports use RxJS 6 style
```bash
npm uninstall rxjs-compat
```
- If removal causes errors, fix remaining RxJS 5 import patterns

### CHANGED — TypeScript
- `@angular/core` 7.0 depends on TypeScript 3.1 (`typescript@~3.1.3`)

## Verification Checklist
- [ ] `npx ng version` shows @angular/core 7.x
- [ ] No `rxjs-compat` in package.json (remove it)
- [ ] TypeScript is ~3.1.x
- [ ] Material elevation/theme and overlay/sidenav usages checked against the Material 7 breaking changes
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
