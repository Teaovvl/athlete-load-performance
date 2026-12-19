import { memo, type CSSProperties } from 'react';
import { countRender } from '@/shared/perf/perfStats';
import type { SensorLogRow as Row } from '../lib/rows';

const fmt = (value: number | undefined) => (value === undefined ? '—' : value.toLocaleString('en-US'));

interface SensorLogRowProps {
  row: Row;
  selected: boolean;
  onSelect: (key: string) => void;
  /** Absolute position inside the virtual list (set by react-window). */
  style?: CSSProperties;
}

/**
 * React.memo: the row re-renders only when its own props change. Selecting a
 * record re-renders two rows (old and new selection) instead of all of them.
 */
export const SensorLogRow = memo(function SensorLogRow({ row, selected, onSelect, style }: SensorLogRowProps) {
  countRender('SensorLogRow');
  return (
    <div
      role="row"
      className={`log-grid__row${selected ? ' log-grid__row--selected' : ''}`}
      style={style}
      onClick={() => onSelect(row.key)}
    >
      <div>{row.date}</div>
      <div className="log-grid__name">{row.athleteName}</div>
      <div>{row.position}</div>
      <div>
        <span className={`badge badge--session-${row.sessionType}`}>{row.sessionType}</span>
      </div>
      <div className="num">{row.durationMin}</div>
      <div className="num">{fmt(row.distance)}</div>
      <div className="num">{fmt(row.hsr)}</div>
      <div className="num">{fmt(row.sprints)}</div>
      <div className="num">{fmt(row.avgHr)}</div>
      <div className="num">{fmt(row.playerLoad)}</div>
      <div className="num">{fmt(row.rpe)}</div>
      <div className="num">
        <strong>{row.fused === null ? '—' : row.fused.toFixed(0)}</strong>
      </div>
    </div>
  );
});
