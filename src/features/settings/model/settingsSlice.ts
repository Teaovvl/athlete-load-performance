import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FusionWeights, Modality } from '@/core/domain/types';
import { DEFAULT_THRESHOLDS, type AcwrThresholds } from '@/shared/lib/workload';

export interface SettingsState {
  thresholds: AcwrThresholds;
  fusionWeights: FusionWeights;
  /** Demo switch: makes the mock API fail, to show error handling. */
  simulateApiErrors: boolean;
}

export const DEFAULT_FUSION_WEIGHTS: FusionWeights = { gps: 0.3, hr: 0.25, imu: 0.25, rpe: 0.2 };

export const initialSettingsState: SettingsState = {
  thresholds: DEFAULT_THRESHOLDS,
  fusionWeights: DEFAULT_FUSION_WEIGHTS,
  simulateApiErrors: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState: initialSettingsState,
  reducers: {
    setThreshold: (state, action: PayloadAction<{ key: keyof AcwrThresholds; value: number }>) => {
      state.thresholds[action.payload.key] = action.payload.value;
    },
    setFusionWeight: (state, action: PayloadAction<{ modality: Modality; value: number }>) => {
      state.fusionWeights[action.payload.modality] = action.payload.value;
    },
    setSimulateApiErrors: (state, action: PayloadAction<boolean>) => {
      state.simulateApiErrors = action.payload;
    },
    resetSettings: (state) => ({ ...initialSettingsState, simulateApiErrors: state.simulateApiErrors }),
  },
  selectors: {
    selectThresholds: (state) => state.thresholds,
    selectFusionWeights: (state) => state.fusionWeights,
    selectSimulateApiErrors: (state) => state.simulateApiErrors,
  },
});

export const { setThreshold, setFusionWeight, setSimulateApiErrors, resetSettings } = settingsSlice.actions;
export const { selectThresholds, selectFusionWeights, selectSimulateApiErrors } = settingsSlice.selectors;
export default settingsSlice.reducer;
