import type { Position } from '@/core/domain/types';

const POSITIONS: (Position | 'All')[] = ['All', 'Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

interface AthleteFiltersProps {
  search: string;
  position: Position | 'All';
  onSearchChange: (value: string) => void;
  onPositionChange: (value: Position | 'All') => void;
}

export function AthleteFilters({ search, position, onSearchChange, onPositionChange }: AthleteFiltersProps) {
  return (
    <div className="filters">
      <input
        className="filters__search"
        type="search"
        placeholder="Search by name…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="Search athletes"
      />
      <select
        value={position}
        onChange={(e) => onPositionChange(e.target.value as Position | 'All')}
        aria-label="Filter by position"
      >
        {POSITIONS.map((p) => (
          <option key={p} value={p}>
            {p === 'All' ? 'All positions' : p}
          </option>
        ))}
      </select>
    </div>
  );
}
