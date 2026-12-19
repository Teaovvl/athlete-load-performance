import { httpClient } from '@/core/api/httpClient';
import type { Athlete } from '@/core/domain/types';

export const athletesApi = {
  getAll: () => httpClient.get<Athlete[]>('/athletes'),
};
