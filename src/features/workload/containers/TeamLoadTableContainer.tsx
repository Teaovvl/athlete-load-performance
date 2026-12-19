import { useMemo } from 'react';
import { selectAthleteNames, useAthletes } from '@/features/athletes';
import { useAppSelector } from '@/shared/hooks/store';
import { AsyncView } from '@/shared/ui';
import { TeamLoadTable } from '../components/TeamLoadTable';
import { useSensorData } from '../hooks/useSensorData';
import { selectTeamSummary } from '../model/selectors';

export function TeamLoadTableContainer() {
  const sensor = useSensorData();
  const athletes = useAthletes();
  const summary = useAppSelector(selectTeamSummary);
  const names = useAppSelector(selectAthleteNames);

  const rows = useMemo(
    () =>
      summary
        .map((s) => ({ ...s, name: names[s.athleteId] ?? s.athleteId }))
        .sort((a, b) => (b.acwr ?? 0) - (a.acwr ?? 0)),
    [summary, names],
  );

  const failed = sensor.status === 'failed' ? sensor : athletes.status === 'failed' ? athletes : null;
  const status = failed ? 'failed' : sensor.status === 'succeeded' && athletes.status === 'succeeded' ? 'succeeded' : 'loading';

  return (
    <AsyncView status={status} error={failed?.error ?? null} onRetry={failed?.reload} loadingLabel="Fusing sensor data…">
      <TeamLoadTable rows={rows} />
    </AsyncView>
  );
}
