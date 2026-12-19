/** Lifecycle of every asynchronous request stored in Redux. */
export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AsyncState {
  status: AsyncStatus;
  error: string | null;
}
