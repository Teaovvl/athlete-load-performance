import type { RawHr } from '@/core/domain/types';
import type { SensorAdapter } from './types';

/** Internal load: Edwards' TRIMP = sum over zones of (minutes in zone x zone weight 1..5). */
export const hrAdapter: SensorAdapter<RawHr> = {
  modality: 'hr',
  label: 'Heart rate',
  unit: 'TRIMP',
  toLoad: (raw) => raw.zones_sec.reduce((sum, seconds, zone) => sum + (seconds / 60) * (zone + 1), 0),
  reference: 180,
};
