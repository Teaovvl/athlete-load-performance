import { useMemo } from 'react';
import { useAppSelector } from '@/shared/hooks/store';
import { AsyncView, EmptyState } from '@/shared/ui';
import { ModalityBreakdownChart } from '../components/ModalityBreakdownChart';
import { useSensorData } from '../hooks/useSensorData';
import { makeSelectModalityBreakdown } from '../model/selectors';

export function ModalityBreakdownContainer({ athleteId }: { athleteId: string }) {
  const { status, error, reload } = useSensorData();
  const selectBreakdown = useMemo(makeSelectModalityBreakdown, []);
  const data = useAppSelector((state) => selectBreakdown(state, athleteId, 12));
  return (
    <AsyncView status={status} error={error} onRetry={reload}>
      {data.length === 0 ? <EmptyState message="No sessions recorded." /> : <ModalityBreakdownChart data={data} />}
    </AsyncView>
  );
}
