import { useAppSelector } from '@/shared/hooks/store';
import { AsyncView } from '@/shared/ui';
import { SessionsTable } from '../components/SessionsTable';
import { useSessions } from '../hooks/useSessions';
import { selectLastCreatedId } from '../model/sessionsSlice';

export function SessionsListContainer() {
  const { sessions, status, error, reload } = useSessions();
  // The session just created by CreateSessionContainer is highlighted here:
  // the two components communicate only through the store.
  const lastCreatedId = useAppSelector(selectLastCreatedId);
  return (
    <AsyncView status={status} error={error} onRetry={reload} loadingLabel="Loading sessions…">
      <SessionsTable sessions={sessions} highlightId={lastCreatedId} />
    </AsyncView>
  );
}
