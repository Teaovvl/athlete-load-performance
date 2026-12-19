# Architecture and project structure

## 1. Layers and dependency rule

The code is organised in five layers. A layer may import only from the layers below it:

```
app  →  pages  →  features  →  shared  →  core
```

| Layer | Responsibility | Examples |
|---|---|---|
| `app` | Wiring: the store, routing, layout, cross-feature orchestration. | `store.ts`, `listeners.ts`, `router.tsx` |
| `pages` | Compose containers of several features into a screen. No business logic. | `DashboardPage`, `AthleteDetailPage` |
| `features` | Independent functional modules, one per business capability. | `auth`, `workload`, `alerts` |
| `shared` | Reusable, domain-agnostic code. | `AsyncView`, `useEnsureLoaded`, `computeAcwr` |
| `core` | Infrastructure and the domain model. | `httpClient`, `types.ts`, `localStore` |

The only exception is type-level: `RootState` and `AppDispatch` types are declared in `app/store.ts` and imported with `import type` (erased at compile time).

## 2. Feature modules

![Feature dependencies](diagrams/feature-dependencies.png)

- Each feature exposes a **public API** (`index.ts`). Deep imports such as
  `@/features/workload/model/selectors` from outside the feature are forbidden by an ESLint rule
  (`no-restricted-imports`), so the internal structure of a feature can change freely.
- Direct dependencies between features are allowed only through the public API, and the graph is **acyclic**:
  `sessions → athletes`, `workload → athletes, sessions, settings`, `alerts → workload, athletes`.
  `auth` and `settings` depend on no other feature.
- Effects that cross feature boundaries (a session was created, so the workload must be reloaded) live in
  `app/listeners.ts`, not inside the features. Neither `sessions` nor `workload` knows about the other's actions.

## 3. Inside a feature: separation of concerns

| Folder | Concern | Rule |
|---|---|---|
| `api/` | Data access | The only place that knows endpoint URLs. Uses `core/httpClient`. |
| `model/` | Business logic and state | Slice, async thunks, memoised selectors. No JSX. |
| `lib/` | Pure domain functions | Framework-free, unit-tested (`fusion.ts`, adapters). |
| `containers/` | Container pattern | Read state with selectors, dispatch actions, pass props down. |
| `components/` | Presenter pattern | Receive props, render UI, raise callbacks. No Redux, no fetching. |
| `hooks/` | Reusable stateful logic | `useAthletes()`, `useSessions()`, `useSensorData()` |

Example: `LoginContainer` reads `status` and `error` from the store and dispatches `login()`.
`LoginForm` only renders inputs and calls `onSubmit(email, password)`.

## 4. State management

The global state has one slice per feature:

```ts
{
  auth:     { token, user, status, error, restoreStatus, profileStatus, ... },
  athletes: { ids, entities, status, error },               // entity adapter
  sessions: { ids, entities, status, error, createStatus, lastCreatedId },
  workload: { records, status, error, lastUpdated, forecasts: { [athleteId]: {status, data, error} } },
  settings: { thresholds, fusionWeights, simulateApiErrors },
  alerts:   { dismissed: string[] },
}
```

Principles:

1. **Single source of truth.** Derived data (fused loads, ACWR, risk levels, alerts, KPIs) is never stored. It is computed by memoised selectors (`createSelector`) from the raw records and the settings. Changing a fusion weight or a threshold therefore updates every screen consistently.
2. **Predictable asynchronous updates.** Every request goes through `createAsyncThunk`, which produces `pending → fulfilled | rejected` actions. Reducers turn them into an explicit `status: 'idle' | 'loading' | 'succeeded' | 'failed'` and an `error`.
3. **Uniform rendering of async states.** `shared/ui/AsyncView` renders a spinner, an error with *Retry*, or the content.
4. **Load on demand, once.** `useEnsureLoaded(status, load)` starts a request only when the status is `idle`. Several components can need the same data without duplicate requests; `fetchForecast` additionally uses the thunk `condition` option.
5. **Central error policy.** `ApiError` carries `code = HTTP_<status>`, which survives RTK serialisation. One listener logs the user out on any `HTTP_401`.
6. **Persistence.** Token, settings and acknowledged alerts are saved to `localStorage` by listeners and restored as `preloadedState`.

## 5. Data flow example

![Data flow](diagrams/data-flow.png)

Communication between independent components happens through the store only:

| Source component | Action | Components that react |
|---|---|---|
| `CreateSessionContainer` (sessions) | `createSession.fulfilled` → listener → `fetchSensorData` | KPIs, team table, team chart, athlete charts, alerts bell |
| `ThresholdsSettingsContainer` (settings) | `setThreshold` | Alerts panel, alerts bell in the header, risk badges, ACWR chart zones |
| `FusionWeightsContainer` (settings) | `setFusionWeight` | Every fused load, ACWR and alert |
| `DemoSettingsContainer` (settings) | `setSimulateApiErrors` → listener reloads data | Every data block shows its error state |

## 6. Multimodal fusion pipeline (workload feature)

```
raw SensorRecord ──► adapters (Adapter pattern) ──► modality indices ──► late fusion ──► daily load ──► ACWR ──► risk
  gps {distance_m, hsr_m, sprints}      gpsAdapter: distance/100 + hsr/20 + sprints
  hr  {zones_sec[5]}                    hrAdapter : Edwards' TRIMP
  imu {player_load_au, acc, dec}        imuAdapter: PlayerLoad + 2·(acc + dec)
  rpe {rpe_cr10, duration_min}          rpeAdapter: CR-10 × minutes (Foster)
```

- Each adapter converts its native payload to a load value and then to an index where **100 = typical training session**. The common scale makes the modalities comparable.
- `fuseLoads()` computes a weighted mean of the **available** modalities and renormalises the weights, so a missing sensor does not distort the result; `coverage` reports how much of the total weight was available.
- Adding a modality (for example, a GNSS-IMU combined unit or a sleep tracker) requires one new adapter and a registry entry; no component changes.
- The forecast comes from the API (`/athletes/:id/forecast`). The current EWMA baseline is a placeholder; the dissertation model will be served by a backend through the same contract.

## 7. Directory listing

```
src/
├── main.tsx                       # starts the mock API, renders <App/>
├── app/
│   ├── App.tsx                    # Provider + RouterProvider
│   ├── store.ts                   # configureStore, root reducer, persisted state
│   ├── listeners.ts               # cross-feature effects (listener middleware)
│   ├── router.tsx                 # routes, RequireAuth guard, React.lazy pages
│   ├── layout/AppLayout.tsx       # sidebar, header, <Outlet/>
│   └── styles.css
├── pages/                         # Dashboard, Athletes, AthleteDetail, Sessions, SensorLog, Settings, Login, NotFound
├── features/
│   ├── auth/        api · model/authSlice · containers (Login, RequireAuth, UserMenu, Profile) · components
│   ├── athletes/    api · model/athletesSlice · hooks/useAthletes · containers · components
│   ├── sessions/    api · model/sessionsSlice · hooks/useSessions · containers · components
│   ├── workload/    api · lib/adapters/* · lib/fusion.ts · model/workloadSlice · model/selectors · containers · components (charts)
│   ├── alerts/      model/alertsSlice (derived alerts) · containers · components
│   ├── sensorLog/   api · model/sensorLogSlice · hooks/useSensorLog · lib/rows.ts · containers · components (virtualized grid)
│   └── settings/    model/settingsSlice · containers · components
├── shared/
│   ├── ui/          AsyncView, Card, StatTile, RiskBadge, Spinner, ErrorState, EmptyState, PageHeader
│   ├── hooks/       store (typed hooks), useEnsureLoaded, useDebouncedValue
│   ├── lib/         workload (ACWR, risk), dates
│   ├── perf/        perfStats (render counters, <Profiler> callback)
│   └── types/       AsyncStatus
├── core/
│   ├── api/         httpClient, apiConfig
│   ├── domain/      types.ts
│   └── storage/     localStore
└── mocks/           db.ts (data generator), archive.ts (sensor log, ~10,000 rows), handlers.ts (REST endpoints), browser.ts
```
