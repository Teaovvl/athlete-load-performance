import type { Session } from '@/core/domain/types';
import { formatShortDate } from '@/shared/lib/dates';
import { EmptyState } from '@/shared/ui';
import { SessionTypeBadge } from './SessionTypeBadge';

interface SessionsTableProps {
  sessions: Session[];
  highlightId?: string | null;
}

export function SessionsTable({ sessions, highlightId }: SessionsTableProps) {
  if (sessions.length === 0) return <EmptyState message="No sessions yet." />;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Title</th>
          <th>Type</th>
          <th className="num">Duration, min</th>
          <th className="num">Athletes</th>
        </tr>
      </thead>
      <tbody>
        {sessions.map((s) => (
          <tr key={s.id} className={s.id === highlightId ? 'row--highlight' : undefined}>
            <td>{formatShortDate(s.date)}</td>
            <td>{s.title}</td>
            <td>
              <SessionTypeBadge type={s.type} />
            </td>
            <td className="num">{s.durationMin}</td>
            <td className="num">{s.athleteIds.length}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
