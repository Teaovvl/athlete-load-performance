import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { ThresholdsForm } from '../components/ThresholdsForm';
import { selectThresholds, setThreshold } from '../model/settingsSlice';

export function ThresholdsSettingsContainer() {
  const dispatch = useAppDispatch();
  const thresholds = useAppSelector(selectThresholds);
  return <ThresholdsForm thresholds={thresholds} onChange={(key, value) => dispatch(setThreshold({ key, value }))} />;
}
