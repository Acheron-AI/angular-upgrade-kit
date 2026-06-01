# Version Reference Guide

## Complete Angular Version Matrix

| Angular | Release | Node.js | TypeScript | Era | ng update | Key Change |
|---------|---------|---------|------------|-----|-----------|------------|
| **2** | Sep 2016 | ^6.9.5 | ~2.0 | Pre-CLI | ❌ | Initial release |
| **4** | Mar 2017 | ^6.9.5 | ~2.2 | Pre-CLI | ❌ | Animations pkg, ng-template |
| **5** | Nov 2017 | ^6.9 / ^8.9 | 2.4–2.5 | Pre-CLI | ❌ | HttpClient, Build Optimizer |
| **6** | May 2018 | ^8.9.4 | ~2.7 | Early CLI | ✅ | **ng update introduced!** RxJS 6 |
| **7** | Oct 2018 | ^8.9 / ^10.9 | ~3.1 | Early CLI | ✅ | CLI prompts, Renderer removed |
| **8** | May 2019 | ^10.9 | ~3.4 | Early CLI | ✅ | Ivy preview, lazy imports |
| **9** | Feb 2020 | ^10.13 / ^12.11 | 3.6–3.7 | Early CLI | ✅ | **Ivy default**, AOT default |
| **10** | Jun 2020 | ^10.13 / ^12.11 | ~3.9 | Early CLI | ✅ | IE 9/10 removed, strict mode |
| **11** | Nov 2020 | ^10.13 / ^12.11 | ~4.0 | Early CLI | ✅ | HMR, TSLint deprecated |
| **12** | May 2021 | ^12.14 / ^14.15 | ~4.2–4.3 | Modern | ✅ | Webpack 5, Ivy-only libs |
| **13** | Nov 2021 | ^14 / ^16 | ~4.4 | Modern | ✅ | **View Engine removed** |
| **14** | Jun 2022 | ^14 / ^16 | ~4.6–4.7 | Modern | ✅ | **RxJS 7 required**, Typed Forms |
| **15** | Nov 2022 | ^14 / ^16 / ^18 | ~4.8 | Modern | ✅ | **Material MDC rewrite** |
| **16** | May 2023 | ^16 / ^18 | ~5.0 | Modern | ✅ | ngcc removed, Signals preview |
| **17** | Nov 2023 | ^18 / ^20 | ~5.2 | Modern | ✅ | **Control flow** @if/@for |
| **18** | May 2024 | ^18 / ^20 | ~5.4 | Modern | ✅ | Functional guards, Signals stable |
| **19** | Nov 2024 | ^18 / ^20 / ^22 | ~5.5–5.6 | Modern | ✅ | Standalone default |
| **20** | May 2025 | ^20 / ^22 | ~5.8 | Modern | ✅ | Karma removed |
| **21** | Nov 2025 | ^20 / ^22 | ~5.8–5.9 | Modern | ✅ | Zoneless, Vitest |

## Reference Files

All 19 version reference files are in `skills/angular-upgrade-kit/references/`:

| File | Transition | Difficulty |
|------|-----------|------------|
| `v2-to-v4.md` | v2→v4 (v3 skipped) | 🟢 Easy |
| `v4-to-v5.md` | v4→v5 | 🟢 Easy |
| `v5-to-v6.md` | v5→v6 | 🔴 Hard (ERA TRANSITION) |
| `v6-to-v7.md` | v6→v7 | 🟢 Easy |
| `v7-to-v8.md` | v7→v8 | 🟡 Medium |
| `v8-to-v9.md` | v8→v9 | 🟡 Medium (Ivy default) |
| `v9-to-v10.md` | v9→v10 | 🟢 Easy |
| `v10-to-v11.md` | v10→v11 | 🟢 Easy |
| `v11-to-v12.md` | v11→v12 | 🟡 Medium (ERA TRANSITION) |
| `v12-to-v13.md` | v12→v13 | 🟡 Medium (View Engine removed) |
| `v13-to-v14.md` | v13→v14 | 🟡 Medium (RxJS 7 required) |
| `v14-to-v15.md` | v14→v15 | 🔴 Hard (Material MDC) |
| `v15-to-v16.md` | v15→v16 | 🟢 Easy |
| `v16-to-v17.md` | v16→v17 | 🟡 Medium (Control flow) |
| `v17-to-v18.md` | v17→v18 | 🟢 Easy |
| `v18-to-v19.md` | v18→v19 | 🟢 Easy |
| `v19-to-v20.md` | v19→v20 | 🟡 Medium (Karma removed) |
| `v20-to-v21.md` | v20→v21 | 🟡 Medium (Zoneless) |

## Hard Stops

These upgrades need extra attention:

1. **v5→v6** — First ng update, RxJS 5→6, workspace format migration
2. **v8→v9** — Ivy becomes default, AOT compilation default
3. **v12→v13** — View Engine completely removed, TSLint→ESLint mandatory
4. **v14→v15** — Complete Material MDC rewrite (biggest single upgrade)
5. **v16→v17** — Control flow syntax migration (*ngIf→@if)

## Adding New Versions

When Angular v22 (or later) is released, add a new file:
`skills/angular-upgrade-kit/references/v21-to-v22.md`

Follow the template in `CONTRIBUTING.md` and update this document's version matrix.
