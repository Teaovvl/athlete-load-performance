import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { useEnsureLoaded } from '@/shared/hooks/useEnsureLoaded';
import {
  fetchSessions,
  selectAllSessions,
  selectSessionsError,
  selectSessionsStatus,
} from '../model/sessionsSlice';

export function useSessions() {
  const dispatch = useAppDispatch();
  const sessions = useAppSelector(selectAllSessions);
  const status = useAppSelector(selectSessionsStatus);
  const error = useAppSelector(selectSessionsError);
  const reload = useCallback(() => void dispatch(fetchSessions()), [dispatch]);
  useEnsureLoaded(status, reload);
  return { sessions, status, error, reload };
}
