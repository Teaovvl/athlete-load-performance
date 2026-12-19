import type { SortKey } from '../lib/rows';

/** Columns of the sensor log grid; `sortKey` makes a column sortable. */
export const COLUMNS: { label: string; sortKey?: SortKey; numeric?: boolean }[] = [
  { label: 'Date', sortKey: 'date' },
  { label: 'Athlete', sortKey: 'athleteName' },
  { label: 'Position' },
  { label: 'Session' },
  { label: 'Min', numeric: true },
  { label: 'Distance, m', sortKey: 'distance', numeric: true },
  { label: 'HSR, m', numeric: true },
  { label: 'Sprints', numeric: true },
  { label: 'Avg HR', sortKey: 'avgHr', numeric: true },
  { label: 'PlayerLoad', sortKey: 'playerLoad', numeric: true },
  { label: 'RPE', sortKey: 'rpe', numeric: true },
  { label: 'Load index', sortKey: 'fused', numeric: true },
];

export const ROW_HEIGHT = 36;
export const GRID_HEIGHT = 560;
