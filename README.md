# Athlete Load Performance

**Assignment 2 — Performance profiling and optimization of a data-intensive frontend application**

Author: Amina Nigmatullina, group CSE 2602-M

In this assignment I took my React dashboard from Assignment 1 (training load monitoring for team sports)
and added a data-intensive page to it: the **Sensor log**. It shows **9,543 sensor records** in one table
with search, filters, sorting and row selection. First I built it the slow way on purpose, measured it,
found the bottlenecks, and then optimized it step by step, measuring after each step.

The technical report (in Russian) is here: [`docs/Технический_отчет.docx`](docs/Технический_отчет.docx).

---

## Where to find each part of the assignment

| Assignment task | What I did | Where it is |
|---|---|---|
| App with ≥ 2,000 records | Sensor log page, 9,543 records in a table | `src/features/sensorLog/`, page `/sensor-log` |
| Initial version with problems | All rows in the DOM, data processed on every render, new callbacks every render, one big bundle | branch [`v1-initial`](https://github.com/Teaovvl/athlete-load-performance/tree/v1-initial) |
| Task 1: initial analysis | React DevTools Profiler, `<Profiler>` + render counters, browser DevTools (Playwright), Lighthouse | `docs/performance/` (`results-initial.json`, `lighthouse-initial.json`, screenshots) |
| Task 2: rendering optimization | `React.memo`, `useMemo`, `useCallback`, `react-window` virtualization | commits `2ba1203` and `822086a`, see the table below |
| Task 3: loading optimization | `React.lazy` + `Suspense` for pages, bundle analysis | commit `f10cbaa`, `src/app/router.tsx`, `docs/performance/bundle-*.html` |
| Task 4: evaluation | Before/after tables with % improvement, trade-offs | `docs/performance/README.md`, report sections 6–7 |
| Profiling screenshots | React DevTools Profiler, Lighthouse, bundle treemaps | `docs/performance/screenshots/` |
| Optimized version | Final code | branch [`v2-optimized`](https://github.com/Teaovvl/athlete-load-performance/tree/v2-optimized) (`main` = same code + measurements and report) |

Every optimization is a separate commit, so the effect of each one can be measured on its own:

```
0ad9c63  Initial version: sensor log with ~10,000 records (unoptimized)
d45e97b  Measure the initial version (Profiler, Lighthouse, bundle)
2ba1203  Optimize rendering with React.memo, useMemo and useCallback
822086a  Virtualize the sensor log with react-window
f10cbaa  Lazy-load pages with React.lazy and Suspense
```

---

## The data: where it comes from and how it gets to the table

There is no real backend. The data is generated in the browser by a **mock REST API** (MSW, Mock Service Worker),
the same as in Assignment 1. The app sends normal HTTP requests, and MSW answers them with generated data.

**What one record is.** One athlete in one training session or match, with the raw data of four sensors:

| Sensor | Fields (examples) |
|---|---|
| GPS | distance, high-speed running, sprints, max speed |
| Heart rate | average and max HR, time in each of the 5 HR zones |
| Accelerometer (IMU) | PlayerLoad, accelerations, decelerations |
| RPE (survey) | how hard the session felt (CR-10 scale), duration |

**How the 9,543 records are made** (`src/mocks/archive.ts`, `src/mocks/db.ts`):

- 16 athletes, two seasons (730 days).
- A weekly cycle: recovery on Monday, training Tuesday–Friday, match on Saturday, Sunday off.
- Each session type has its own intensity and duration (a match is the hardest), and each athlete has their own body mass and maximum heart rate, so the numbers look realistic.
- Like with real sensors, some values can be missing (a sensor was not worn or the battery died).
- About 5% of athletes miss a session (injury, illness).
- The generator uses a fixed seed, so the data is the same on every run and the measurements can be repeated.

**The path from the API to the screen:**

```
src/mocks/archive.ts         generates the records
        ↓
src/mocks/handlers.ts        GET /api/sensor-log returns them (with network delay)
        ↓
features/sensorLog/api       sensorLogApi.ts sends the request
        ↓
features/sensorLog/model     sensorLogSlice.ts keeps them in the Redux store
        ↓
features/sensorLog/lib       rows.ts joins records with athletes, computes the fused load,
                             filters and sorts
        ↓
features/sensorLog/containers  SensorLogContainer.tsx
        ↓
features/sensorLog/components  SensorLogTable → SensorLogRow (12 columns)
```

---

## Results

All numbers are medians of 5 runs.

| Metric | Initial | Optimized | Improvement |
|---|---:|---:|---:|
| Open Sensor log (data → painted), ms | 1,912 | 53 | **97.2%** |
| Search, one keystroke, ms | 164.5 | 7.4 | **95.5%** |
| Sort, ms | 1,966 | 17.1 | **99.1%** |
| Select a row, ms | 688 | 13.5 | **98.0%** |
| Rows re-rendered when selecting a row | 9,543 | 1.5 | 99.98% |
| DOM nodes | 143,232 | 456 | 99.7% |
| JS heap, MB | 54.7 | 23.7 | 56.7% |
| Lighthouse score, Sensor log | 69 | 98 | +29 points |
| Total Blocking Time, Sensor log, ms | 4,799 | 171 | **96.4%** |
| Main JS bundle (gzip), kB | 215 | 96 | **55.3%** |
| JS downloaded on the login page (gzip), kB | 313 | 196 | 37.4% |

The biggest effect came from **virtualization**: `memo`/`useMemo`/`useCallback` alone fixed the extra re-renders,
but opening and sorting were still about 2 seconds, because the browser still had to lay out 143,000 DOM nodes.

Full tables (including each step separately), method and screenshots: [`docs/performance/README.md`](docs/performance/README.md).

---

## Where the optimizations are in the code

| Technique | File |
|---|---|
| `useMemo`, `useCallback` | `src/features/sensorLog/containers/SensorLogContainer.tsx` |
| `React.memo` | `src/features/sensorLog/components/SensorLogRow.tsx` and the other components in that folder |
| `react-window` virtualization | `src/features/sensorLog/components/SensorLogTable.tsx` |
| `React.lazy` + `Suspense` | `src/app/router.tsx`, `src/app/layout/AppLayout.tsx` |
| `<Profiler>` and render counters | `src/shared/perf/perfStats.ts` |

---

## How to run

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173, press **Sign in** (the demo account is already filled in) and open **Sensor log** in the menu.

To run the initial version, switch to the `v1-initial` branch (`git checkout v1-initial`), or download it from GitHub
(branch menu → `v1-initial` → Code → Download ZIP), then run the same two commands.

| Command | What it does |
|---|---|
| `npm run dev` | development server |
| `npm run build` / `npm run preview` | production build and local server |
| `npm run build:profile` / `npm run preview:profile` | production build with React profiling turned on |
| `npm run measure -- --label <name>` | rendering measurements (Playwright) |
| `npm run lighthouse -- --label <name>` | Lighthouse measurements |
| `ANALYZE=<name> npm run build` | bundle treemap |
| `npm test`, `npm run lint` | unit tests and ESLint |

---

## Repository structure

```
src/
  app/                 store, router (lazy pages), layout
  pages/               pages, including SensorLogPage
  features/sensorLog/  the data-intensive table (this assignment)
  features/...         other features from Assignment 1
  shared/perf/         Profiler callback and render counters
  mocks/               mock REST API and data generator
scripts/
  measure.mjs          rendering measurements
  lighthouse.mjs       Lighthouse measurements
docs/
  Технический_отчет.docx    technical report
  performance/         results (JSON), Lighthouse reports, bundle treemaps, screenshots
  architecture.md      application architecture (from Assignment 1)
```
