import type { SessionType } from '@/core/domain/types';

export function SessionTypeBadge({ type }: { type: SessionType }) {
  return <span className={`badge badge--session-${type}`}>{type}</span>;
}
