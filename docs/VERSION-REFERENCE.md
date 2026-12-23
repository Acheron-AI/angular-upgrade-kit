# Version Reference Guide

Node.js, TypeScript and RxJS ranges for every release are in **[skills/angular-upgrade-kit/references/compatibility.md](../skills/angular-upgrade-kit/references/compatibility.md)**, which is copied from [angular.dev/reference/versions](https://angular.dev/reference/versions). That file is the only place the ranges are maintained.

## Steps

| Step | Released | Era | Reference | Key change |
|------|----------|-----|-----------|------------|
| v2 → v4 | 2017-03 | Pre-CLI | [v2-to-v4](../skills/angular-upgrade-kit/references/v2-to-v4.md) | Animations package, `ng-template` (v3 was skipped) |
| v4 → v5 | 2017-11 | Pre-CLI | [v4-to-v5](../skills/angular-upgrade-kit/references/v4-to-v5.md) | `HttpClient` replaces `Http` |
| v5 → v6 | 2018-05 | Early CLI | [v5-to-v6](../skills/angular-upgrade-kit/references/v5-to-v6.md) | **`ng update` arrives**, RxJS 6 |
| v6 → v7 | 2018-10 | Early CLI | [v6-to-v7](../skills/angular-upgrade-kit/references/v6-to-v7.md) | CLI prompts, Renderer removed |
| v7 → v8 | 2019-05 | Early CLI | [v7-to-v8](../skills/angular-upgrade-kit/references/v7-to-v8.md) | Dynamic `import()` lazy routes, `ViewChild` static flag |
| v8 → v9 | 2020-02 | Early CLI | [v8-to-v9](../skills/angular-upgrade-kit/references/v8-to-v9.md) | **Ivy default** |
| v9 → v10 | 2020-06 | Early CLI | [v9-to-v10](../skills/angular-upgrade-kit/references/v9-to-v10.md) | IE 9/10 dropped, strict mode option |
| v10 → v11 | 2020-11 | Early CLI | [v10-to-v11](../skills/angular-upgrade-kit/references/v10-to-v11.md) | TSLint deprecated, HMR |
| v11 → v12 | 2021-05 | Modern | [v11-to-v12](../skills/angular-upgrade-kit/references/v11-to-v12.md) | Webpack 5, Ivy-only libraries |
| v12 → v13 | 2021-11 | Modern | [v12-to-v13](../skills/angular-upgrade-kit/references/v12-to-v13.md) | View Engine removed |
| v13 → v14 | 2022-06 | Modern | [v13-to-v14](../skills/angular-upgrade-kit/references/v13-to-v14.md) | Typed Forms, RxJS 7 recommended |
| v14 → v15 | 2022-11 | Modern | [v14-to-v15](../skills/angular-upgrade-kit/references/v14-to-v15.md) | **Material MDC rewrite** (`/upgrade-mdc`) |
| v15 → v16 | 2023-05 | Modern | [v15-to-v16](../skills/angular-upgrade-kit/references/v15-to-v16.md) | ngcc removed, signals preview |
| v16 → v17 | 2023-11 | Modern | [v16-to-v17](../skills/angular-upgrade-kit/references/v16-to-v17.md) | `@if`/`@for` control flow, esbuild |
| v17 → v18 | 2024-05 | Modern | [v17-to-v18](../skills/angular-upgrade-kit/references/v17-to-v18.md) | Signals stable, `HttpClientModule` deprecated |
| v18 → v19 | 2024-11 | Modern | [v18-to-v19](../skills/angular-upgrade-kit/references/v18-to-v19.md) | Standalone default |
| v19 → v20 | 2025-05-28 | Modern | [v19-to-v20](../skills/angular-upgrade-kit/references/v19-to-v20.md) | `TestBed.get`/`InjectFlags` removed, `*ngIf` deprecated |
| v20 → v21 | 2025-11-19 | Modern | [v20-to-v21](../skills/angular-upgrade-kit/references/v20-to-v21.md) | Zoneless default, TypeScript 5.9 |
| **v21 → v22** | **2026-06-03** | Modern | [v21-to-v22](../skills/angular-upgrade-kit/references/v21-to-v22.md) | **OnPush default**, strictTemplates default, TypeScript 6.0, Node ≥ 22.22 |
| v22 → v23 | ~2027-06 | — | not yet | Announced so far: server-side XHR removal in `@angular/platform-server` |

## Release cadence and support (from v22)
- One major release a year, with 4–6 minor releases.
- 12 months of active support, then 12 months of LTS.
- A deprecated API survives at least one major release.
- As of 2026-12: **v22 is active**, **v21 is LTS**, and v20 and older are EOL.

## Rules the pipeline enforces
1. **One major at a time.** `upgrade-state.js start` refuses skips. v2 → v4 is the only jump, because v3 never existed.
2. **Node first.** The scout blocks a step when the active Node version does not satisfy the target. Use the switch points in compatibility.md.
3. **No reference, no upgrade.** `/upgrade-to` stops when `references/v{FROM}-to-v{TO}.md` is missing.
4. **Modernisation is separate.** Control flow, zoneless, Vitest, `@Service()` and removing `Eager` each go in their own commit, after the step is green.
