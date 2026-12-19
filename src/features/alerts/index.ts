/** Public API of the alerts (notifications) feature. */
export { AlertsBellContainer } from './containers/AlertsBellContainer';
export { AlertsPanelContainer } from './containers/AlertsPanelContainer';
export { default as alertsReducer, initialAlertsState, type AlertsState } from './model/alertsSlice';
