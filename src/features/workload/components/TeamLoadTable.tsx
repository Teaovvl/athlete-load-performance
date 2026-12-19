import { Link } from 'react-router-dom';
import { round } from '@/shared/lib/workload';
import { EmptyState, RiskBadge } from '@/shared/ui';
import type { AthleteWorkloadSummary } from '../model/selectors';

interface TeamLoadTableProps {
  rows: (AthleteWorkloadSummary & { name: string })[];
}

export function TeamLoadTable({ rows }: TeamLoadTableProps) {
  if (rows.length === 0) return <EmptyState message="No sensor data yet." />;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Athlete</th>
          <th className="num">Acute (7 d)</th>
          <th className="num">Chronic (28 d)</th>
          <th className="num">ACWR</th>
          <th>Status</th>
          <th className="num">Last session</th>
          <th className="num">Data coverage</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.athleteId}>
            <td>
              <Link to={`/athletes/${r.athleteId}`}>{r.name}</Link>
            </td>
            <td className="num">{Math.round(r.acute)}</td>
            <td className="num">{Math.round(r.chronic)}</td>
            <td className="num">
              <strong>{r.acwr === null ? '—' : round(r.acwr).toFixed(2)}</strong>
            </td>
            <td>
              <RiskBadge level={r.risk} />
            </td>
            <td className="num">{r.lastSessionLoad === null ? '—' : Math.round(r.lastSessionLoad)}</td>
            <td className="num">{Math.round(r.coverage * 100)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
