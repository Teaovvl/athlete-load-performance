import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { useEnsureLoaded } from '@/shared/hooks/useEnsureLoaded';
import {
  fetchSensorLog,
  selectSensorLogEntries,
  selectSensorLogError,
  selectSensorLogStatus,
} from '../model/sensorLogSlice';

/** Gives a component the full sensor log and loads it on first use. */
export function useSensorLog() {
  const dispatch = useAppDispatch();
  const entries = useAppSelector(selectSensorLogEntries);
  const status = useAppSelector(selectSensorLogStatus);
  const error = useAppSelector(selectSensorLogError);
  const reload = useCallback(() => void dispatch(fetchSensorLog()), [dispatch]);
  useEnsureLoaded(status, reload);
  return { entries, status, error, reload };
}
