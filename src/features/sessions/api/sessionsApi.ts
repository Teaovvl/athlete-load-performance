import { httpClient } from '@/core/api/httpClient';
import type { Session } from '@/core/domain/types';

export type NewSession = Omit<Session, 'id'> & {
  /** Planned intensity relative to a typical training (1.0). */
  intensity?: number;
};

export const sessionsApi = {
  getAll: () => httpClient.get<Session[]>('/sessions'),
  create: (session: NewSession) => httpClient.post<Session>('/sessions', session),
};
