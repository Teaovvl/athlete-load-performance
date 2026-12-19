import { memo, useMemo } from 'react';
import { areEqual, FixedSizeList, type ListChildComponentProps } from 'react-window';
import { EmptyState } from '@/shared/ui';
import type { SensorLogRow as Row, SortKey, SortState } from '../lib/rows';
import { GRID_HEIGHT, ROW_HEIGHT } from './columns';
import { SensorLogHeader } from './SensorLogHeader';
import { SensorLogRow } from './SensorLogRow';

interface SensorLogTableProps {
  rows: Row[];
  sort: SortState;
  selectedKey: string | null;
  onSort: (key: SortKey) => void;
  onSelect: (key: string) => void;
}

interface ItemData {
  rows: Row[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
}

/** One visible line of the virtual list; `style` positions it inside the scroll area. */
const VirtualRow = memo(function VirtualRow({ index, style, data }: ListChildComponentProps<ItemData>) {
  const row = data.rows[index];
  return <SensorLogRow row={row} selected={row.key === data.selectedKey} onSelect={data.onSelect} style={style} />;
}, areEqual);

/**
 * Virtualized grid (react-window): only the rows inside the visible area
 * (plus a few above and below) exist in the DOM, about 25 instead of ~10,000.
 * While scrolling, the same row elements are reused for other records.
 */
export function SensorLogTable({ rows, sort, selectedKey, onSort, onSelect }: SensorLogTableProps) {
  const itemData = useMemo<ItemData>(() => ({ rows, selectedKey, onSelect }), [rows, selectedKey, onSelect]);

  return (
    <div className="log-grid" role="grid" aria-rowcount={rows.length}>
      <SensorLogHeader sort={sort} onSort={onSort} />
      {rows.length === 0 ? (
        <EmptyState message="No records match the search or the filter." />
      ) : (
        <div data-testid="log-body">
          <FixedSizeList
            className="log-grid__body"
            height={GRID_HEIGHT}
            width="100%"
            itemCount={rows.length}
            itemSize={ROW_HEIGHT}
            itemData={itemData}
            itemKey={(index, data) => data.rows[index].key}
            overscanCount={8}
          >
            {VirtualRow}
          </FixedSizeList>
        </div>
      )}
    </div>
  );
}
