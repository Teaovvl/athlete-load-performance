import { Link } from 'react-router-dom';
import { EmptyState } from '@/shared/ui';
import type { WorkloadAlert } from '../model/alertsSlice';

interface AlertsListProps {
  alerts: WorkloadAlert[];
  onDismiss: (id: string) => void;
}

export function AlertsList({ alerts, onDismiss }: AlertsListProps) {
  if (alerts.length === 0) return <EmptyState message="No active alerts. All athletes are in the target zone." />;
  return (
    <ul className="alerts">
      {alerts.map((alert) => (
        <li key={alert.id} className={`alert alert--${alert.level}`}>
          <div className="alert__body">
            <Link to={`/athletes/${alert.athleteId}`} className="alert__title">
              {alert.athleteName} · ACWR {alert.acwr.toFixed(2)}
            </Link>
            <span className="alert__message">{alert.message}</span>
          </div>
          <button type="button" className="button button--ghost" onClick={() => onDismiss(alert.id)}>
            Acknowledge
          </button>
        </li>
      ))}
    </ul>
  );
}
