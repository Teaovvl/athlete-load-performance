import { memo } from 'react';
import type { Modality } from '@/core/domain/types';
import type { SensorLogRow } from '../lib/rows';

const LABELS: Record<Modality, string> = { gps: 'GPS', hr: 'Heart rate', imu: 'Accelerometer', rpe: 'RPE' };

/** Modality breakdown of the selected record. */
export const SensorLogDetails = memo(function SensorLogDetails({ row }: { row: SensorLogRow | null }) {
  if (!row) return <p className="muted">Select a record to see its modality breakdown.</p>;
  return (
    <div className="log-details" data-testid="log-details">
      <strong>
        {row.athleteName} · {row.date} · {row.sessionType}
      </strong>
      {(Object.keys(LABELS) as Modality[]).map((m) => (
        <span key={m}>
          {LABELS[m]}: {row.loads[m] === undefined ? 'no data' : row.loads[m]!.toFixed(0)}
        </span>
      ))}
      <span>
        Fused: <strong>{row.fused === null ? '—' : row.fused.toFixed(0)}</strong> (coverage{' '}
        {Math.round(row.coverage * 100)}%)
      </span>
    </div>
  );
});
