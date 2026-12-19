import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Forecast } from '@/core/domain/types';
import type { AsyncStatus } from '@/shared/types/async';
import { workloadApi } from '../api/workloadApi';
import { normalizeRecord, type NormalizedRecord } from '../lib/fusion';

interface ForecastEntry {
  status: AsyncStatus;
  error: string | null;
  data: Forecast | null;
}

export interface WorkloadState {
  records: NormalizedRecord[];
  status: AsyncStatus;
  error: string | null;
  lastUpdated: string | null;
  forecasts: Record<string, ForecastEntry>;
}

const initialState: WorkloadState = {
  records: [],
  status: 'idle',
  error: null,
  lastUpdated: null,
  forecasts: {},
};

/**
 * Loads raw multimodal sensor data and passes it through the adapters, so the
 * store keeps one normalised, serialisable representation.
 */
export const fetchSensorData = createAsyncThunk('workload/fetchSensorData', async () => {
  const raw = await workloadApi.getSensorData();
  return raw.map(normalizeRecord);
});

export const fetchForecast = createAsyncThunk(
  'workload/fetchForecast',
  (athleteId: string) => workloadApi.getForecast(athleteId),
  {
    // Prevents duplicate requests when several components ask for the same forecast.
    condition: (athleteId, { getState }) => {
      const state = getState() as { workload: WorkloadState };
      return state.workload.forecasts[athleteId]?.status !== 'loading';
    },
  },
);

const workloadSlice = createSlice({
  name: 'workload',
  initialState,
  reducers: {
    /** Forecasts become stale when new sessions are added. */
    invalidateForecasts: (state) => {
      state.forecasts = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSensorData.pending, (state) => {
        // Keep showing old data during a background refresh.
        if (state.records.length === 0) state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSensorData.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.records = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchSensorData.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load sensor data';
      })
      .addCase(fetchForecast.pending, (state, action) => {
        state.forecasts[action.meta.arg] = { status: 'loading', error: null, data: null };
      })
      .addCase(fetchForecast.fulfilled, (state, action) => {
        state.forecasts[action.meta.arg] = { status: 'succeeded', error: null, data: action.payload };
      })
      .addCase(fetchForecast.rejected, (state, action) => {
        state.forecasts[action.meta.arg] = {
          status: 'failed',
          error: action.error.message ?? 'Could not load the forecast',
          data: null,
        };
      });
  },
});

export const { invalidateForecasts } = workloadSlice.actions;
export default workloadSlice.reducer;
