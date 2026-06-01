# v6 → v7 Breaking Changes (Era 2: Early CLI)
> **Released**: v7 — October 2018 | **Era**: Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=6.0-7.0&l=1

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^8.9.4 / ^10.9.0 |
| TypeScript | ~3.1.6 |
| RxJS | ^6.3.0 |

## ng update Commands
```bash
ng update @angular/cli@7 @angular/core@7
ng update @angular/cdk@7 @angular/material@7  # if using Material
```

## Breaking Changes

### CHANGED — CLI Prompts
- `ng new`, `ng add`, `ng generate` now prompt for options interactively
- Use `--defaults` flag to skip prompts in CI

### CHANGED — `@angular/material` CDK
- Virtual scrolling: `ScrollingModule` from `@angular/cdk/scrolling`
- Drag and drop: `DragDropModule` from `@angular/cdk/drag-drop`
- These are new features, no migration needed

### CHANGED — Reflect Metadata
```json
// tsconfig.json — remove this (no longer needed)
"emitDecoratorMetadata": true  // Can be removed in v7
```

### CHANGED — Angular Material
- Material now has improved accessibility
- Some component DOM structure changed slightly

### CHANGED — RxJS
- Remove `rxjs-compat` if you haven't already
```bash
npm uninstall rxjs-compat
```
- If removal causes errors, fix remaining RxJS 5 import patterns

### CHANGED — TypeScript
- Must be on TypeScript 3.1.x
- `typescript@~3.1.6`

### CHANGED — `@angular/core`
- `Renderer` fully removed → must use `Renderer2`
```typescript
// BEFORE
import { Renderer } from '@angular/core';
constructor(private renderer: Renderer) {}

// AFTER
import { Renderer2 } from '@angular/core';
constructor(private renderer: Renderer2) {}
```

## Verification Checklist
- [ ] `npx ng version` shows @angular/core 7.x
- [ ] No `rxjs-compat` in package.json (remove it)
- [ ] No `Renderer` imports (use `Renderer2`)
- [ ] TypeScript is ~3.1.x
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
