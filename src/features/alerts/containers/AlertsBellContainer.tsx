import { useSensorData } from '@/features/workload';
import { useAppSelector } from '@/shared/hooks/store';
import { AlertsBell } from '../components/AlertsBell';
import { selectActiveAlerts } from '../model/alertsSlice';

/** Lives in the header, far from the dashboard, yet shows the same live data. */
export function AlertsBellContainer() {
  useSensorData();
  const alerts = useAppSelector(selectActiveAlerts);
  const highCount = alerts.filter((a) => a.level === 'high').length;
  return <AlertsBell count={alerts.length} highCount={highCount} />;
}
