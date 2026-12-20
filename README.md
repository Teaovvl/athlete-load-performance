# Athlete Load Performance

**Assignment 2: performance profiling and optimization of a data-intensive frontend application.**

A React + Redux Toolkit dashboard for monitoring the training load of athletes in team sports.
Its **Sensor log** page shows **9,543 multimodal sensor records** (GPS, heart rate,
accelerometer, RPE) of the last two seasons in one table with search, filtering,
sorting and row selection. Every row also runs a multimodal fusion calculation.

## Two versions

| Version | Git | Description |
|---|---|---|
| Initial | branch [`v1-initial`](../../tree/v1-initial) | Performance problems on purpose: all ~10,000 rows in the DOM, data processing on every render, new callbacks on every render, one big bundle |
| Optimized | branch [`v2-optimized`](../../tree/v2-optimized); `main` = optimized code + measurements and report | `React.memo`, `useMemo`, `useCallback`, `react-window` virtualization, `React.lazy` + `Suspense` |

Each optimization is a separate commit, so its effect can be measured on its own.

## Results

| Metric | Initial | Optimized | Improvement |
|---|---:|---:|---:|
| Open Sensor log (data → painted), ms | 1,912 | 53 | **97.2%** |
| Search, one keystroke, ms | 164.5 | 7.4 | **95.5%** |
| Sort, ms | 1,966 | 17.1 | **99.1%** |
| Select a row, ms | 688 | 13.5 | **98.0%** |
| DOM nodes | 143,232 | 456 | 99.7% |
| Lighthouse score, Sensor log | 69 | 98 | +29 points |
| Total Blocking Time, Sensor log, ms | 4,799 | 171 | **96.4%** |
| Main JS bundle (gzip), kB | 215 | 96 | **55.3%** |

Full tables, method and screenshots: [`docs/performance/`](docs/performance/README.md).
Technical report (in Russian): [`docs/Технический_отчет.docx`](docs/Технический_отчет.docx).

## Getting started

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173, press **Sign in** (the demo account is filled in) and open **Sensor log**.

To run the initial version: `git checkout v1-initial && npm install && npm run dev`.

| Script | Purpose |
|---|---|
| `npm run dev` | development server |
| `npm run build` / `npm run preview` | production build and local server |
| `npm run build:profile` / `npm run preview:profile` | production build with React profiling enabled |
| `npm run measure -- --label <name>` | rendering measurements (Playwright) |
| `npm run lighthouse -- --label <name>` | Lighthouse measurements |
| `ANALYZE=<name> npm run build` | bundle treemap |
| `npm test`, `npm run lint` | unit tests and ESLint |

## Where the optimizations are

| Technique | File |
|---|---|
| `useMemo`, `useCallback` | `src/features/sensorLog/containers/SensorLogContainer.tsx` |
| `React.memo` | `src/features/sensorLog/components/SensorLogRow.tsx` and other components in that folder |
| `react-window` virtualization | `src/features/sensorLog/components/SensorLogTable.tsx` |
| `React.lazy` + `Suspense` | `src/app/router.tsx`, `src/app/layout/AppLayout.tsx` |
| Render counters and `<Profiler>` | `src/shared/perf/perfStats.ts` |
| Mock API with the dataset | `src/mocks/archive.ts`, `src/mocks/handlers.ts` |

The application architecture (feature-based modules, Container/Presenter, Redux Toolkit)
comes from Assignment 1 and is described in [`docs/architecture.md`](docs/architecture.md).
