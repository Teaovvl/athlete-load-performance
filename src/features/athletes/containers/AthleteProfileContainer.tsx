import { useAppSelector } from '@/shared/hooks/store';
import { AsyncView, EmptyState } from '@/shared/ui';
import { AthleteProfileCard } from '../components/AthleteProfileCard';
import { selectAthleteById } from '../model/athletesSlice';
import { useAthletes } from '../hooks/useAthletes';

export function AthleteProfileContainer({ athleteId }: { athleteId: string }) {
  const { status, error, reload } = useAthletes();
  const athlete = useAppSelector((state) => selectAthleteById(state, athleteId));
  return (
    <AsyncView status={status} error={error} onRetry={reload}>
      {athlete ? <AthleteProfileCard athlete={athlete} /> : <EmptyState message="Athlete not found." />}
    </AsyncView>
  );
}
