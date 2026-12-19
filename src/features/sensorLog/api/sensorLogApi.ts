import { httpClient } from '@/core/api/httpClient';
import type { SensorLogEntry } from '@/core/domain/types';

export const sensorLogApi = {
  getAll: () => httpClient.get<SensorLogEntry[]>('/sensor-log'),
};
