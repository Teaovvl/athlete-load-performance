import type { Modality, SensorRecord } from '@/core/domain/types';
import { gpsAdapter } from './gpsAdapter';
import { hrAdapter } from './hrAdapter';
import { imuAdapter } from './imuAdapter';
import { rpeAdapter } from './rpeAdapter';
import { toIndex } from './types';

/**
 * Registry of supported modalities. Supporting a new sensor means writing one
 * adapter and adding it here; no component has to change.
 */
export const MODALITIES: Modality[] = ['gps', 'hr', 'imu', 'rpe'];

export const MODALITY_LABELS: Record<Modality, string> = {
  gps: gpsAdapter.label,
  hr: hrAdapter.label,
  imu: imuAdapter.label,
  rpe: rpeAdapter.label,
};

/** Converts every available modality of a record into the common load index. */
export function normalizeModalities(record: SensorRecord): Partial<Record<Modality, number>> {
  const loads: Partial<Record<Modality, number>> = {};
  if (record.gps) loads.gps = toIndex(gpsAdapter, record.gps);
  if (record.hr) loads.hr = toIndex(hrAdapter, record.hr);
  if (record.imu) loads.imu = toIndex(imuAdapter, record.imu);
  if (record.rpe) loads.rpe = toIndex(rpeAdapter, record.rpe);
  return loads;
}
