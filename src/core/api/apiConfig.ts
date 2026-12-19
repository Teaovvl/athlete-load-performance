/**
 * Runtime configuration of the HTTP layer.
 * Mutated only by the app layer (see app/listeners.ts) so that the core
 * layer never depends on a feature.
 */
export const apiConfig = {
  baseUrl: '/api',
  authToken: null as string | null,
  /** Demo switch: asks the mock API to answer with HTTP 500. */
  simulateErrors: false,
};
