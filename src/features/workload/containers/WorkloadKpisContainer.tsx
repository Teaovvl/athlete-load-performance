import { selectSessionsLast7Days, useSessions } from '@/features/sessions';
import { useAppSelector } from '@/shared/hooks/store';
import { AsyncView, StatTile } from '@/shared/ui';
import { useSensorData } from '../hooks/useSensorData';
import { selectTeamKpis } from '../model/selectors';

export function WorkloadKpisContainer() {
  const { status, error, reload } = useSensorData();
  useSessions();
  const kpis = useAppSelector(selectTeamKpis);
  const sessionsThisWeek = useAppSelector(selectSessionsLast7Days).length;

  return (
    <AsyncView status={status} error={error} onRetry={reload}>
      <div className="kpis">
        <StatTile label="Athletes monitored" value={kpis.monitored} />
        <StatTile label="Sessions, last 7 days" value={sessionsThisWeek} />
        <StatTile
          label="Team mean ACWR"
          value={kpis.avgAcwr === null ? '—' : kpis.avgAcwr.toFixed(2)}
          hint="Sweet spot 0.8–1.3"
        />
        <StatTile
          label="At risk (ACWR high)"
          value={kpis.atRisk}
          tone={kpis.atRisk > 0 ? 'danger' : 'good'}
        />
        <StatTile label="Under-training" value={kpis.underTraining} tone={kpis.underTraining > 0 ? 'warning' : 'good'} />
        <StatTile label="Sensor data coverage" value={`${Math.round(kpis.coverage * 100)}%`} />
      </div>
    </AsyncView>
  );
}
