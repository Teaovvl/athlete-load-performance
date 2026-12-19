import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { SensorLogEntry } from '@/core/domain/types';
import type { AsyncState } from '@/shared/types/async';
import { sensorLogApi } from '../api/sensorLogApi';

interface SensorLogState extends AsyncState {
  entries: SensorLogEntry[];
}

const initialState: SensorLogState = { entries: [], status: 'idle', error: null };

export const fetchSensorLog = createAsyncThunk('sensorLog/fetchAll', () => sensorLogApi.getAll());

const sensorLogSlice = createSlice({
  name: 'sensorLog',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSensorLog.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSensorLog.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.entries = action.payload;
      })
      .addCase(fetchSensorLog.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Could not load the sensor log';
      });
  },
  selectors: {
    selectSensorLogEntries: (state) => state.entries,
    selectSensorLogStatus: (state) => state.status,
    selectSensorLogError: (state) => state.error,
  },
});

export const { selectSensorLogEntries, selectSensorLogStatus, selectSensorLogError } =
  sensorLogSlice.selectors;
export default sensorLogSlice.reducer;
