import type { ReactNode } from 'react';
import type { AsyncStatus } from '@/shared/types/async';
import { ErrorState } from './ErrorState';
import { Spinner } from './Spinner';

interface AsyncViewProps {
  status: AsyncStatus;
  error: string | null;
  onRetry?: () => void;
  loadingLabel?: string;
  children: ReactNode;
}

/**
 * Renders the three states of an asynchronous request in one consistent way:
 * loading -> spinner, failed -> error with retry, succeeded -> children.
 */
export function AsyncView({ status, error, onRetry, loadingLabel, children }: AsyncViewProps) {
  if (status === 'idle' || status === 'loading') return <Spinner label={loadingLabel} />;
  if (status === 'failed') return <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />;
  return <>{children}</>;
}
