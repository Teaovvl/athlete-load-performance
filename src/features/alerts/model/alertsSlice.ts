import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import type { RiskLevel } from '@/core/domain/types';
import { selectAthleteNames } from '@/features/athletes';
import { selectTeamSummary } from '@/features/workload';
import { todayISO } from '@/shared/lib/dates';

export interface AlertsState {
  /** ids of alerts the user has acknowledged */
  dismissed: string[];
}

export const initialAlertsState: AlertsState = { dismissed: [] };

const alertsSlice = createSlice({
  name: 'alerts',
  initialState: initialAlertsState,
  reducers: {
    dismissAlert: (state, action: PayloadAction<string>) => {
      if (!state.dismissed.includes(action.payload)) state.dismissed.push(action.payload);
    },
    restoreAlerts: (state) => {
      state.dismissed = [];
    },
  },
});

export type AlertLevel = Extract<RiskLevel, 'high' | 'elevated' | 'low'>;

export interface WorkloadAlert {
  id: string;
  athleteId: string;
  athleteName: string;
  level: AlertLevel;
  acwr: number;
  message: string;
}

const MESSAGES: Record<AlertLevel, string> = {
  high: 'ACWR in the danger zone: consider reducing the load',
  elevated: 'Load is rising faster than the athlete is adapted to',
  low: 'Load well below the chronic level: risk of detraining',
};
const ORDER: Record<AlertLevel, number> = { high: 0, elevated: 1, low: 2 };

/**
 * Alerts are not stored: they are derived from the workload summary and the
 * thresholds in Settings. Changing a threshold updates the alerts instantly.
 */
export const selectAllAlerts = createSelector(
  [selectTeamSummary, selectAthleteNames],
  (summary, names): WorkloadAlert[] => {
    const today = todayISO();
    return summary
      .filter((s): s is typeof s & { risk: AlertLevel; acwr: number } =>
        (s.risk === 'high' || s.risk === 'elevated' || s.risk === 'low') && s.acwr !== null,
      )
      .map((s) => ({
        id: `${s.athleteId}:${s.risk}:${today}`,
        athleteId: s.athleteId,
        athleteName: names[s.athleteId] ?? s.athleteId,
        level: s.risk,
        acwr: s.acwr,
        message: MESSAGES[s.risk],
      }))
      .sort((a, b) => ORDER[a.level] - ORDER[b.level] || b.acwr - a.acwr);
  },
);

const selectDismissed = (state: RootState) => state.alerts.dismissed;

export const selectActiveAlerts = createSelector([selectAllAlerts, selectDismissed], (alerts, dismissed) =>
  alerts.filter((a) => !dismissed.includes(a.id)),
);

export const selectDismissedCount = createSelector(
  [selectAllAlerts, selectDismissed],
  (alerts, dismissed) => alerts.filter((a) => dismissed.includes(a.id)).length,
);

export const { dismissAlert, restoreAlerts } = alertsSlice.actions;
export default alertsSlice.reducer;
