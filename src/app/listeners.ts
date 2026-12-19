/**
 * Cross-feature orchestration.
 * Features never call each other's actions directly; the app layer reacts to
 * events of one feature and triggers effects in another. Adding or removing a
 * feature therefore requires changes in one place only.
 */
import { createListenerMiddleware, isAnyOf, isRejected } from '@reduxjs/toolkit';
import { apiConfig } from '@/core/api/apiConfig';
import { localStore, STORAGE_KEYS } from '@/core/storage/localStore';
import { fetchAthletes } from '@/features/athletes';
import { login, logout } from '@/features/auth';
import { createSession, fetchSessions } from '@/features/sessions';
import { setSimulateApiErrors } from '@/features/settings';
import { fetchSensorData, invalidateForecasts } from '@/features/workload';
import type { AppDispatch, RootState } from './store';

export const listenerMiddleware = createListenerMiddleware();
const startAppListening = listenerMiddleware.startListening.withTypes<RootState, AppDispatch>();

// 1. Session token: keep the HTTP client and localStorage in sync with the auth slice.
startAppListening({
  matcher: isAnyOf(login.fulfilled, logout),
  effect: (_action, api) => {
    const { token } = api.getState().auth;
    apiConfig.authToken = token;
    if (token) localStore.set(STORAGE_KEYS.token, token);
    else localStore.remove(STORAGE_KEYS.token);
  },
});

// 2. Any request answered with 401 ends the session, wherever it came from.
startAppListening({
  predicate: (action) =>
    isRejected(action) && action.error.code === 'HTTP_401' && !login.rejected.match(action),
  effect: (_action, api) => {
    api.dispatch(logout());
  },
});

// 3. A new session changes the workload of its participants:
//    sessions feature -> refresh sensor data and forecasts of the workload feature.
startAppListening({
  actionCreator: createSession.fulfilled,
  effect: (_action, api) => {
    api.dispatch(invalidateForecasts());
    void api.dispatch(fetchSensorData());
  },
});

// 4. Settings are persisted and pushed to the HTTP layer on every change.
startAppListening({
  predicate: (_action, current, previous) => current.settings !== previous.settings,
  effect: (_action, api) => {
    const { settings } = api.getState();
    apiConfig.simulateErrors = settings.simulateApiErrors;
    localStore.set(STORAGE_KEYS.settings, settings);
  },
});

// 5. Acknowledged alerts survive a page reload.
startAppListening({
  predicate: (_action, current, previous) => current.alerts.dismissed !== previous.alerts.dismissed,
  effect: (_action, api) => {
    localStore.set(STORAGE_KEYS.dismissedAlerts, api.getState().alerts.dismissed);
  },
});

// 6. Demo mode switched on/off: reload all data so the effect is visible at once.
startAppListening({
  actionCreator: setSimulateApiErrors,
  effect: (_action, api) => {
    api.dispatch(invalidateForecasts());
    void api.dispatch(fetchAthletes());
    void api.dispatch(fetchSessions());
    void api.dispatch(fetchSensorData());
  },
});
