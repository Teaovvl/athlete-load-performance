import { useEffect } from 'react';
import type { AsyncStatus } from '@/shared/types/async';

/**
 * Starts loading a resource the first time a component needs it.
 * Several independent containers can call it for the same resource:
 * the request is sent only once because the status leaves 'idle'.
 */
export function useEnsureLoaded(status: AsyncStatus, load: () => void): void {
  useEffect(() => {
    if (status === 'idle') load();
  }, [status, load]);
}
