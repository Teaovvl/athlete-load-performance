import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit';
import type { Athlete } from '@/core/domain/types';
import type { AsyncState } from '@/shared/types/async';
import { athletesApi } from '../api/athletesApi';

/** Normalised storage: { ids: [...], entities: { [id]: athlete } }. */
const athletesAdapter = createEntityAdapter<Athlete>({
  sortComparer: (a, b) => a.number - b.number,
});

const initialState = athletesAdapter.getInitialState<AsyncState>({ status: 'idle', error: null });

export const fetchAthletes = createAsyncThunk('athletes/fetchAll', () => athletesApi.getAll());

const athletesSlice = createSlice({
  name: 'athletes',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAthletes.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAthletes.fulfilled, (state, action) => {
        state.status = 'succeeded';
        athletesAdapter.setAll(state, action.payload);
      })
      .addCase(fetchAthletes.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load athletes';
      });
  },
  selectors: {
    selectAthletesStatus: (state) => state.status,
    selectAthletesError: (state) => state.error,
  },
});

type AthletesSliceState = typeof initialState;
const adapterSelectors = athletesAdapter.getSelectors(
  (state: { athletes: AthletesSliceState }) => state.athletes,
);

export const selectAllAthletes = adapterSelectors.selectAll;
export const selectAthleteById = adapterSelectors.selectById;

/** id -> name lookup used by other features (sessions, workload, alerts). */
export const selectAthleteNames = createSelector([adapterSelectors.selectEntities], (entities) =>
  Object.fromEntries(Object.values(entities).map((a) => [a.id, a.name])) as Record<string, string>,
);

export const { selectAthletesStatus, selectAthletesError } = athletesSlice.selectors;
export default athletesSlice.reducer;
