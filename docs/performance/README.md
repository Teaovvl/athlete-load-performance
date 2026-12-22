# Performance measurements

All numbers are medians of 5 runs in headless Chromium on the same machine.
Rendering metrics come from `scripts/measure.mjs` (profiling build), loading
metrics from `scripts/lighthouse.mjs` (production build, Lighthouse default
mobile settings: simulated slow 4G and 4x CPU slowdown).

Versions:

| Label | Git | What changed |
|---|---|---|
| initial | branch `v1-initial` | unoptimized version |
| step1-memo | commit "Optimize rendering…" | `React.memo`, `useMemo`, `useCallback` |
| step2-virtualization | commit "Virtualize…" | `react-window` list virtualization |
| optimized | branch `v2-optimized` | + route-level lazy loading (`React.lazy`, `Suspense`) |

## Rendering: Sensor log page (9,543 records)

| Metric | Initial | Step 1: memo | Step 2: virtualization | Optimized | Improvement |
|---|---:|---:|---:|---:|---:|
| Open log: data received → table painted, ms | 1,912 | 1,888 | 50 | 53 | **97.2%** |
| Rows rendered when opening | 9,543 | 9,543 | 24 | 24 | 99.7% |
| DOM nodes | 143,232 | 143,232 | 449 | 456 | 99.7% |
| JS heap, MB | 54.7 | 54.8 | 26.7 | 23.7 | 56.7% |
| Search: one keystroke, ms | 164.5 | 71.2 | 6.6 | 7.4 | **95.5%** |
| Clear search, ms | 1,736 | 1,666 | 12.9 | 11.9 | 99.3% |
| Sort by distance, ms | 1,966 | 2,000 | 15.2 | 17.1 | **99.1%** |
| Sort: React render time, ms | 574 | 9.7 | 2.3 | 2.7 | 99.5% |
| Select a row, ms | 688 | 114 | 14 | 13.5 | **98.0%** |
| Rows re-rendered when selecting | 9,543 | 1.5 | 1.5 | 1.5 | 99.98% |

Interaction time = from the browser event to the next painted frame.
React render time = sum of `<Profiler>` `actualDuration` of the table.

### React DevTools Profiler

The same actions recorded in React DevTools Profiler (standalone `react-devtools`, development mode, Ranked view).
Development mode is slower, so the absolute numbers are higher than in the table above.

| Commit | Initial | Optimized |
|---|---:|---:|
| Open log, render, ms | 1,029.9 | 42.4 |
| Select a row, render, ms | 1,799.6 | 1.7 |

![Open log](screenshots/profiler-open-compare.png)
![Select a row](screenshots/profiler-select-compare.png)

Single screenshots: `screenshots/profiler-{open,select}-{initial,optimized}.png`.

## Loading: Lighthouse

| Metric | Initial | All pages lazy | Optimized | Improvement |
|---|---:|---:|---:|---:|
| **Sensor log** performance score | 69 | 99 | 98 | +29 points |
| Sensor log Total Blocking Time, ms | 4,799 | 124 | 171 | **96.4%** |
| Sensor log Largest Contentful Paint, ms | 1,882 | 1,326 | 1,282 | 31.9% |
| Sensor log JS execution (bootup), ms | 2,942 | 624 | 590 | 79.9% |
| **Login** performance score | 100 | 98 | 100 | — |
| Login Largest Contentful Paint, ms | 755 | 2,474 | 757 | 0% (regression fixed) |
| Login JS downloaded (gzip), kB | 313 | 196 | 196 | **37.4%** |
| Login JS execution (bootup), ms | 132 | 89 | 86 | 34.8% |

"All pages lazy" also loaded the login page lazily: the browser needed one more
round trip before the first screen, so LCP of the login page got worse. In the
optimized version the entry page stays in the main bundle.

## Bundle

| File | Initial | Optimized |
|---|---:|---:|
| Main bundle `index-*.js` | 731 kB (215 kB gzip) | 287 kB (96 kB gzip) |
| Charts (`recharts`) | inside the main bundle | separate chunk, 430 kB, loaded only on pages with charts |
| Page chunks | — | 8 chunks, 0.3–6 kB each |
| Mock API (`msw`, demo only) | 315 kB, separate chunk | 315 kB, separate chunk |

Treemaps: [`bundle-initial.html`](bundle-initial.html), [`bundle-optimized.html`](bundle-optimized.html).
Raw build output: [`build-initial.txt`](build-initial.txt), [`build-optimized.txt`](build-optimized.txt).

## Reproduce

```bash
npm install
npm run build:profile && npm run preview:profile    # terminal 1
npm run measure -- --label my-run                   # terminal 2

npm run build && npm run preview                    # terminal 1
npm run lighthouse -- --label my-run                # terminal 2

ANALYZE=my-run npm run build                        # bundle treemap
```
