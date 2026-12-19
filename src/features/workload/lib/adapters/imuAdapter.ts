import type { RawImu } from '@/core/domain/types';
import type { SensorAdapter } from './types';

/** Mechanical load from the accelerometer: PlayerLoad plus accelerations/decelerations. */
export const imuAdapter: SensorAdapter<RawImu> = {
  modality: 'imu',
  label: 'IMU',
  unit: 'AU',
  toLoad: (raw) => raw.player_load_au + 2 * (raw.accelerations + raw.decelerations),
  reference: 880,
};
