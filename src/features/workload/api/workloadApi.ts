import { httpClient } from '@/core/api/httpClient';
import type { Forecast, SensorRecord } from '@/core/domain/types';

export const workloadApi = {
  getSensorData: () => httpClient.get<SensorRecord[]>('/sensor-data'),
  getForecast: (athleteId: string) => httpClient.get<Forecast>(`/athletes/${athleteId}/forecast`),
};
