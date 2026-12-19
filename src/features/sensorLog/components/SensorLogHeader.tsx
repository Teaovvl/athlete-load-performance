import { memo } from 'react';
import type { SortKey, SortState } from '../lib/rows';
import { COLUMNS } from './columns';

interface SensorLogHeaderProps {
  sort: SortState;
  onSort: (key: SortKey) => void;
}

export const SensorLogHeader = memo(function SensorLogHeader({ sort, onSort }: SensorLogHeaderProps) {
  return (
    <div className="log-grid__row log-grid__row--head" role="row">
      {COLUMNS.map((col) => {
        const active = col.sortKey === sort.key;
        return (
          <div key={col.label} role="columnheader" className={col.numeric ? 'num' : undefined}>
            {col.sortKey ? (
              <button type="button" className="log-grid__sort" onClick={() => onSort(col.sortKey!)}>
                {col.label}
                {active ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}
              </button>
            ) : (
              col.label
            )}
          </div>
        );
      })}
    </div>
  );
});
