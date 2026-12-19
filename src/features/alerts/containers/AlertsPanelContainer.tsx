import { useAthletes } from '@/features/athletes';
import { useSensorData } from '@/features/workload';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { AsyncView } from '@/shared/ui';
import { AlertsList } from '../components/AlertsList';
import { dismissAlert, restoreAlerts, selectActiveAlerts, selectDismissedCount } from '../model/alertsSlice';

export function AlertsPanelContainer() {
  const dispatch = useAppDispatch();
  const { status, error, reload } = useSensorData();
  useAthletes();
  const alerts = useAppSelector(selectActiveAlerts);
  const dismissedCount = useAppSelector(selectDismissedCount);

  return (
    <AsyncView status={status} error={error} onRetry={reload}>
      <AlertsList alerts={alerts} onDismiss={(id) => dispatch(dismissAlert(id))} />
      {dismissedCount > 0 && (
        <button type="button" className="link-button" onClick={() => dispatch(restoreAlerts())}>
          Show {dismissedCount} acknowledged
        </button>
      )}
    </AsyncView>
  );
}
