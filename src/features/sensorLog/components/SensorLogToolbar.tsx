import { memo } from 'react';
import type { SessionFilter } from '../lib/rows';

const SESSION_FILTERS: { value: SessionFilter; label: string }[] = [
  { value: 'all', label: 'All sessions' },
  { value: 'training', label: 'Training' },
  { value: 'match', label: 'Match' },
  { value: 'recovery', label: 'Recovery' },
];

interface SensorLogToolbarProps {
  query: string;
  sessionType: SessionFilter;
  shown: number;
  total: number;
  onQueryChange: (value: string) => void;
  onSessionTypeChange: (value: SessionFilter) => void;
}

export const SensorLogToolbar = memo(function SensorLogToolbar({
  query,
  sessionType,
  shown,
  total,
  onQueryChange,
  onSessionTypeChange,
}: SensorLogToolbarProps) {
  return (
    <div className="filters">
      <input
        className="filters__search"
        type="search"
        placeholder="Search by athlete…"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        aria-label="Search by athlete"
      />
      <select
        value={sessionType}
        onChange={(e) => onSessionTypeChange(e.target.value as SessionFilter)}
        aria-label="Filter by session type"
      >
        {SESSION_FILTERS.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>
      <span className="filters__count" data-testid="row-count">
        {shown.toLocaleString('en-US')} of {total.toLocaleString('en-US')} records
      </span>
    </div>
  );
});
