import type { RawGps } from '@/core/domain/types';
import type { SensorAdapter } from './types';

/** External load: volume (distance) plus high-intensity running and sprints. */
export const gpsAdapter: SensorAdapter<RawGps> = {
  modality: 'gps',
  label: 'GPS',
  unit: 'AU',
  toLoad: (raw) => raw.distance_m / 100 + raw.hsr_m / 20 + raw.sprints,
  reference: 110,
};
