import type { AcwrThresholds } from '@/shared/lib/workload';

interface ThresholdsFormProps {
  thresholds: AcwrThresholds;
  onChange: (key: keyof AcwrThresholds, value: number) => void;
}

const FIELDS: { key: keyof AcwrThresholds; label: string; hint: string }[] = [
  { key: 'low', label: 'Under-training below', hint: 'ACWR lower than this value' },
  { key: 'elevated', label: 'Elevated risk above', hint: 'Upper bound of the "sweet spot"' },
  { key: 'high', label: 'High risk above', hint: '"Danger zone" of injury risk' },
];

export function ThresholdsForm({ thresholds, onChange }: ThresholdsFormProps) {
  return (
    <div className="form-grid">
      {FIELDS.map(({ key, label, hint }) => (
        <label key={key} className="field">
          <span>{label}</span>
          <input
            type="number"
            step={0.05}
            min={0.1}
            max={3}
            value={thresholds[key]}
            onChange={(e) => {
              const value = Number(e.target.value);
              if (Number.isFinite(value) && value > 0) onChange(key, value);
            }}
          />
          <small>{hint}</small>
        </label>
      ))}
    </div>
  );
}
