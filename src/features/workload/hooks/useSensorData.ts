import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { useEnsureLoaded } from '@/shared/hooks/useEnsureLoaded';
import { selectWorkloadError, selectWorkloadStatus } from '../model/selectors';
import { fetchSensorData } from '../model/workloadSlice';

/** Loads the multimodal sensor data once and exposes its request state. */
export function useSensorData() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectWorkloadStatus);
  const error = useAppSelector(selectWorkloadError);
  const reload = useCallback(() => void dispatch(fetchSensorData()), [dispatch]);
  useEnsureLoaded(status, reload);
  return { status, error, reload };
}
