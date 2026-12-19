import { Link } from 'react-router-dom';
import type { Athlete } from '@/core/domain/types';
import { EmptyState } from '@/shared/ui';

export function AthletesTable({ athletes }: { athletes: Athlete[] }) {
  if (athletes.length === 0) return <EmptyState message="No athletes match the filters." />;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>#</th>
          <th>Name</th>
          <th>Position</th>
          <th className="num">Age</th>
          <th className="num">Mass, kg</th>
          <th className="num">HR max</th>
        </tr>
      </thead>
      <tbody>
        {athletes.map((a) => (
          <tr key={a.id}>
            <td>{a.number}</td>
            <td>
              <Link to={`/athletes/${a.id}`}>{a.name}</Link>
            </td>
            <td>{a.position}</td>
            <td className="num">{a.age}</td>
            <td className="num">{a.massKg}</td>
            <td className="num">{a.maxHr}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
