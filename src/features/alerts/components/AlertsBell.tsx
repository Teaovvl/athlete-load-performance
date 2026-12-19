import { Link } from 'react-router-dom';

export function AlertsBell({ count, highCount }: { count: number; highCount: number }) {
  return (
    <Link to="/#alerts" className="alerts-bell" aria-label={`${count} active alerts`}>
      <span aria-hidden="true">🔔</span>
      {count > 0 && <span className={`alerts-bell__count ${highCount > 0 ? 'is-high' : ''}`}>{count}</span>}
    </Link>
  );
}
