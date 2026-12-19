import type { FusionWeights, Modality } from '@/core/domain/types';

const LABELS: Record<Modality, string> = {
  gps: 'GPS (external load)',
  hr: 'Heart rate (internal load)',
  imu: 'Accelerometer / IMU',
  rpe: 'Session RPE (subjective)',
};

interface FusionWeightsFormProps {
  weights: FusionWeights;
  onChange: (modality: Modality, value: number) => void;
}

export function FusionWeightsForm({ weights, onChange }: FusionWeightsFormProps) {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  return (
    <div className="weights">
      {(Object.keys(LABELS) as Modality[]).map((modality) => (
        <label key={modality} className="weights__row">
          <span className="weights__label">{LABELS[modality]}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={weights[modality]}
            onChange={(e) => onChange(modality, Number(e.target.value))}
          />
          <span className="weights__value">
            {total > 0 ? Math.round((weights[modality] / total) * 100) : 0}%
          </span>
        </label>
      ))}
      <small>Weights are normalised to 100% over the modalities available in each session.</small>
    </div>
  );
}
