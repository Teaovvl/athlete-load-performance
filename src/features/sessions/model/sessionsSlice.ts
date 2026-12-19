import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit';
import type { Session } from '@/core/domain/types';
import { addDays, todayISO } from '@/shared/lib/dates';
import type { AsyncState, AsyncStatus } from '@/shared/types/async';
import { sessionsApi, type NewSession } from '../api/sessionsApi';

const sessionsAdapter = createEntityAdapter<Session>({
  sortComparer: (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id, undefined, { numeric: true }),
});

interface SessionsExtraState extends AsyncState {
  createStatus: AsyncStatus;
  createError: string | null;
  lastCreatedId: string | null;
}

const initialState = sessionsAdapter.getInitialState<SessionsExtraState>({
  status: 'idle',
  error: null,
  createStatus: 'idle',
  createError: null,
  lastCreatedId: null,
});

export const fetchSessions = createAsyncThunk('sessions/fetchAll', () => sessionsApi.getAll());

export const createSession = createAsyncThunk('sessions/create', (session: NewSession) =>
  sessionsApi.create(session),
);

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState,
  reducers: {
    resetCreateStatus: (state) => {
      state.createStatus = 'idle';
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSessions.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSessions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        sessionsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchSessions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load sessions';
      })
      .addCase(createSession.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createSession.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.lastCreatedId = action.payload.id;
        sessionsAdapter.addOne(state, action.payload);
      })
      .addCase(createSession.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.error.message ?? 'Could not create the session';
      });
  },
  selectors: {
    selectSessionsStatus: (state) => state.status,
    selectSessionsError: (state) => state.error,
    selectCreateStatus: (state) => state.createStatus,
    selectCreateError: (state) => state.createError,
    selectLastCreatedId: (state) => state.lastCreatedId,
  },
});

type SessionsSliceState = typeof initialState;
const adapterSelectors = sessionsAdapter.getSelectors(
  (state: { sessions: SessionsSliceState }) => state.sessions,
);

export const selectAllSessions = adapterSelectors.selectAll;

export const selectSessionsLast7Days = createSelector([selectAllSessions], (sessions) => {
  const from = addDays(todayISO(), -6);
  return sessions.filter((s) => s.date >= from);
});

export const { resetCreateStatus } = sessionsSlice.actions;
export const {
  selectSessionsStatus,
  selectSessionsError,
  selectCreateStatus,
  selectCreateError,
  selectLastCreatedId,
} = sessionsSlice.selectors;
export default sessionsSlice.reducer;
