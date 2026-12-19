import { useAppSelector } from '@/shared/hooks/store';
import { AsyncView } from '@/shared/ui';
import { TeamLoadChart } from '../components/TeamLoadChart';
import { useSensorData } from '../hooks/useSensorData';
import { selectTeamDailySeries } from '../model/selectors';

export function TeamLoadChartContainer() {
  const { status, error, reload } = useSensorData();
  const series = useAppSelector(selectTeamDailySeries);
  return (
    <AsyncView status={status} error={error} onRetry={reload}>
      <TeamLoadChart data={series.slice(-28)} />
    </AsyncView>
  );
}
