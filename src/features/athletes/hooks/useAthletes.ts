import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { useEnsureLoaded } from '@/shared/hooks/useEnsureLoaded';
import {
  fetchAthletes,
  selectAllAthletes,
  selectAthletesError,
  selectAthletesStatus,
} from '../model/athletesSlice';

/**
 * Reusable custom hook: gives any component the athlete roster together with
 * its request state, and loads it on first use.
 */
export function useAthletes() {
  const dispatch = useAppDispatch();
  const athletes = useAppSelector(selectAllAthletes);
  const status = useAppSelector(selectAthletesStatus);
  const error = useAppSelector(selectAthletesError);
  const reload = useCallback(() => void dispatch(fetchAthletes()), [dispatch]);
  useEnsureLoaded(status, reload);
  return { athletes, status, error, reload };
}
