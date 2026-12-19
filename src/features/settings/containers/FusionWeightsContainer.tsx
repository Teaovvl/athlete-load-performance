import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { FusionWeightsForm } from '../components/FusionWeightsForm';
import { selectFusionWeights, setFusionWeight } from '../model/settingsSlice';

export function FusionWeightsContainer() {
  const dispatch = useAppDispatch();
  const weights = useAppSelector(selectFusionWeights);
  return (
    <FusionWeightsForm
      weights={weights}
      onChange={(modality, value) => dispatch(setFusionWeight({ modality, value }))}
    />
  );
}
