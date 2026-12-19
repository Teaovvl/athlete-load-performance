import type { RawRpe } from '@/core/domain/types';
import type { SensorAdapter } from './types';

/** Subjective internal load: session-RPE (Foster) = CR-10 rating x duration. */
export const rpeAdapter: SensorAdapter<RawRpe> = {
  modality: 'rpe',
  label: 'sRPE',
  unit: 'AU',
  toLoad: (raw) => raw.rpe_cr10 * raw.duration_min,
  reference: 410,
};
