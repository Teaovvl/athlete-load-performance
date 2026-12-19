import { EmptyState } from '@/shared/ui';
import type { SensorLogRow as Row, SortKey, SortState } from '../lib/rows';
import { GRID_HEIGHT } from './columns';
import { SensorLogHeader } from './SensorLogHeader';
import { SensorLogRow } from './SensorLogRow';

interface SensorLogTableProps {
  rows: Row[];
  sort: SortState;
  selectedKey: string | null;
  onSort: (key: SortKey) => void;
  onSelect: (key: string) => void;
}

/** Initial version: every row of the log is rendered into the DOM. */
export function SensorLogTable({ rows, sort, selectedKey, onSort, onSelect }: SensorLogTableProps) {
  return (
    <div className="log-grid" role="grid" aria-rowcount={rows.length}>
      <SensorLogHeader sort={sort} onSort={onSort} />
      {rows.length === 0 ? (
        <EmptyState message="No records match the search or the filter." />
      ) : (
        <div className="log-grid__body" style={{ height: GRID_HEIGHT }} data-testid="log-body">
          {rows.map((row) => (
            <SensorLogRow
              key={row.key}
              row={row}
              selected={row.key === selectedKey}
              onSelect={() => onSelect(row.key)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
