# v5 → v6 Breaking Changes (⚠️ ERA TRANSITION)
> **Released**: v6 — May 2018 | **Era Transition**: Pre-CLI → Early CLI
> **Official Guide**: https://angular.dev/update-guide?v=5.0-6.0&l=1
> **🎉 MILESTONE: `ng update` introduced! Use it from v6 onwards.**

## Environment Requirements
| Requirement | Version |
|-------------|---------|
| Node.js | ^8.9.4 |
| TypeScript | ~2.7.2 |
| RxJS | ^6.0.0 (with `rxjs-compat` bridge) |
| Angular CLI | ^6.0.0 |

## Upgrade Method
This is the **last manual upgrade**. From v6 onwards, use `ng update`.

```bash
# 1. Update Angular CLI globally
npm install -g @angular/cli@6

# 2. Update local CLI first
npm install @angular/cli@6 --save-dev

# 3. NOW use ng update for the first time!
ng update @angular/cli@6
ng update @angular/core@6

# 4. Install RxJS compat layer
npm install rxjs-compat
```

## Breaking Changes

### CHANGED — Angular CLI Workspace Format
```
# BEFORE (v5)
.angular-cli.json     ← old format

# AFTER (v6)
angular.json          ← new workspace format
```
- `ng update @angular/cli` auto-migrates this
- `apps` array → `projects` object
- Multiple projects/libraries supported in one workspace

### CHANGED — RxJS 5 → RxJS 6 (⚠️ MAJOR)
```typescript
// BEFORE (RxJS 5) — imported from specific paths
import { Observable } from 'rxjs/Observable';
import { Subject } from 'rxjs/Subject';
import 'rxjs/add/operator/map';

// AFTER (RxJS 6) — imported from root
import { Observable, Subject } from 'rxjs';
import { map, filter, catchError } from 'rxjs/operators';

// BEFORE — chained operators
this.http.get(url).map(res => res.json()).catch(err => ...)

// AFTER — pipe operators
this.http.get(url).pipe(
  map(res => res),
  catchError(err => ...)
)
```
- Install `rxjs-compat` for backward compatibility during migration
- Use `rxjs-tslint` rules to auto-fix: `npx rxjs-tslint-rules --fix`
- Remove `rxjs-compat` once all imports are migrated

### CHANGED — Angular Material Package Rename
```typescript
// BEFORE (v5)
import { MatButtonModule } from '@angular/material';

// AFTER (v6) — scoped imports
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
// etc.
```
- `ng update @angular/material` handles this automatically

### NEW — `ng add` Command
- Install and configure packages: `ng add @angular/material`
- Supports: PWA, Elements, Material, etc.

### NEW — `ng update` Command
- Automated dependency updates with code migration schematics
- **Use for all future upgrades!**

### CHANGED — Tree-shakable Providers
```typescript
// BEFORE (v5)
@Injectable()
export class MyService { }
// + providers array in NgModule

// AFTER (v6) — tree-shakable
@Injectable({ providedIn: 'root' })
export class MyService { }
// No need to add to providers array
```
- Optional but recommended for new services

### REMOVED — `@angular/http`
- Must use `@angular/common/http` (`HttpClientModule`)
- If you didn't migrate in v5, do it now

### CHANGED — Library Support
- Angular CLI now supports building libraries with `ng generate library`
- Uses `ng-packagr` internally

## Verification Checklist
- [ ] `angular.json` exists (not `.angular-cli.json`)
- [ ] RxJS 6 imports: `import { ... } from 'rxjs'` and `'rxjs/operators'`
- [ ] `rxjs-compat` installed as bridge (remove later)
- [ ] No `import { ... } from '@angular/http'`
- [ ] Material imports use scoped paths: `@angular/material/button`
- [ ] `ng version` shows CLI 6.x
- [ ] App builds: `ng build --prod`
- [ ] Tests pass: `ng test`
