# Angular ↔ Node.js / TypeScript / RxJS Compatibility

**Single source of truth** for the kit. The planner, scout and upgrader all read this file.
- Every row is copied from the official table at https://angular.dev/reference/versions (checked 2026-12-23).
- Rows before v9: Angular and the CLI were not version-synced (v4/v5 used CLI 1.x).

Before relying on a row, run `npm view @angular/core@<major> engines peerDependencies --json` to confirm it.

| Angular | Node.js | TypeScript | RxJS | Support status (2026-12) |
|---------|---------|------------|------|--------------------------|
| **22.x** | `^22.22.3 \|\| ^24.15.0 \|\| ^26.0.0` | `>=6.0.0 <6.1.0` | `^6.5.3 \|\| ^7.4.0` | **Active** (latest) — LTS until ~2028-06 |
| 21.x | `^20.19.0 \|\| ^22.12.0 \|\| ^24.0.0` | `>=5.9.0 <6.0.0` | `^6.5.3 \|\| ^7.4.0` | LTS until ~2027-06 |
| 20.2–20.3 | `^20.19.0 \|\| ^22.12.0 \|\| ^24.0.0` | `>=5.8.0 <6.0.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 20.0–20.1 | same | `>=5.8.0 <5.9.0` | same | EOL |
| 19.2 | `^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0` | `>=5.5.0 <5.9.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 19.1 | same | `>=5.5.0 <5.8.0` | same | EOL |
| 19.0 | same | `>=5.5.0 <5.7.0` | same | EOL |
| 18.1–18.2 | `^18.19.1 \|\| ^20.11.1 \|\| ^22.0.0` | `>=5.4.0 <5.6.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 18.0 | same | `>=5.4.0 <5.5.0` | same | EOL |
| 17.3 | `^18.13.0 \|\| ^20.9.0` | `>=5.2.0 <5.5.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 17.1–17.2 | same | `>=5.2.0 <5.4.0` | same | EOL |
| 17.0 | same | `>=5.2.0 <5.3.0` | same | EOL |
| 16.1–16.2 | `^16.14.0 \|\| ^18.10.0` | `>=4.9.3 <5.2.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 16.0 | same | `>=4.9.3 <5.1.0` | same | EOL |
| 15.1–15.2 | `^14.20.0 \|\| ^16.13.0 \|\| ^18.10.0` | `>=4.8.2 <5.0.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 15.0 | same | `~4.8.2` | same | EOL |
| 14.2–14.3 | `^14.15.0 \|\| ^16.10.0` | `>=4.6.2 <4.9.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 14.0–14.1 | same | `>=4.6.2 <4.8.0` | same | EOL |
| 13.3–13.4 | `^12.20.0 \|\| ^14.15.0 \|\| ^16.10.0` | `>=4.4.3 <4.7.0` | `^6.5.3 \|\| ^7.4.0` | EOL |
| 13.1–13.2 | same | `>=4.4.3 <4.6.0` | same | EOL |
| 13.0 | same | `~4.4.3` | same | EOL |
| 12.2 | `^12.14.0 \|\| ^14.15.0` | `>=4.2.3 <4.4.0` | `^6.5.3 \|\| ^7.0.0` | EOL |
| 12.1 | same | `>=4.2.3 <4.4.0` | `^6.5.3` | EOL |
| 12.0 | same | `~4.2.3` | `^6.5.3` | EOL |
| 11.1–11.2 | `^10.13.0 \|\| ^12.11.0` | `>=4.0.0 <4.2.0` | `^6.5.3` | EOL |
| 11.0 | same | `~4.0.0` | `^6.5.3` | EOL |
| 10.1–10.2 | `^10.13.0 \|\| ^12.11.0` | `>=3.9.0 <4.1.0` | `^6.5.3` | EOL |
| 10.0 | same | `~3.9.0` | `^6.5.3` | EOL |
| 9.1 | `^10.13.0 \|\| ^12.11.0` | `>=3.6.0 <3.9.0` | `^6.5.3` | EOL |
| 9.0 | same | `>=3.6.0 <3.8.0` | `^6.5.3` | EOL |
| 8.2 | `^10.9.0` | `>=3.4.2 <3.6.0` | `^6.4.0` | EOL |
| 8.0–8.1 | `^10.9.0` | `~3.4.2` | `^6.4.0` | EOL |
| 7.2 | `^8.9.0 \|\| ^10.9.0` | `>=3.1.3 <3.3.0` | `^6.0.0` | EOL |
| 7.0–7.1 | same | `~3.1.3` | `^6.0.0` | EOL |
| 6.1 | `^8.9.0` | `>=2.7.2 <3.0.0` | `^6.0.0` | EOL |
| 6.0 | `^8.9.0` | `~2.7.2` | `^6.0.0` | EOL |
| 5.2 | `^6.9.0 \|\| ^8.9.0` | `>=2.4.2 <2.7.0` | `^5.5.0` | EOL |
| 5.0–5.1 | same | `~2.4.2` | `^5.5.0` | EOL |
| 4.2–4.4 | `^6.9.0 \|\| ^8.9.0` (CLI 1.4) | `>=2.1.6 <2.5.0` | `^5.0.1` | EOL |
| 4.0–4.1 | `^6.9.0` | `>=2.1.6 <2.4.0` | `^5.0.1` | EOL |
| 2.x | `^6.9.0` | `>=1.8.0 <2.2.0` | `^5.0.1` | EOL |

> zone.js for v22: `~0.15.0 || ~0.16.0`. It is optional, since zoneless has been the default for new apps since v21.

## Node switch points

Each step's `ng update` runs under the **target** version's Node range, and the old version's build has to work too. So pick a Node version that satisfies **both** sides of the step:

| Step | Node that satisfies both sides |
|------|--------------------------------|
| 16 → 17 | 18.13+ |
| 17 → 18 | 18.19+ or 20.11+ |
| 18 → 19 → 20 | 20.19+ or 22.12+ |
| 20 → 21 | 20.19+, 22.12+ or 24 |
| 21 → 22 | **22.22.3+ or 24.15+** (Node 20 dropped) |

## Release cadence
Angular released two majors a year up to v21. **From v22 on it ships one major a year** (v23 ≈ June 2027), with 12 months of active support followed by 12 months of LTS. Never hard-code "latest": run `npm view @angular/core dist-tags.latest`.
