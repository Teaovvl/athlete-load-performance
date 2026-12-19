/**
 * Data processing for the sensor log: building table rows (multimodal fusion
 * of every record), filtering, sorting and summary statistics.
 * Pure functions: they do not know about React or Redux.
 */
import type {
  Athlete,
  FusionWeights,
  Modality,
  Position,
  SensorLogEntry,
  SessionType,
} from '@/core/domain/types';
import { fuseLoads, normalizeRecord } from '@/features/workload';

export interface SensorLogRow {
  key: string;
  date: string;
  athleteName: string;
  position: Position | '—';
  sessionType: SessionType;
  durationMin: number;
  distance?: number;
  hsr?: number;
  sprints?: number;
  avgHr?: number;
  playerLoad?: number;
  rpe?: number;
  loads: Partial<Record<Modality, number>>;
  fused: number | null;
  coverage: number;
}

export type SortKey = 'date' | 'athleteName' | 'distance' | 'avgHr' | 'playerLoad' | 'rpe' | 'fused';

export interface SortState {
  key: SortKey;
  dir: 'asc' | 'desc';
}

export type SessionFilter = SessionType | 'all';

export function buildRows(
  entries: SensorLogEntry[],
  athletes: Athlete[],
  weights: FusionWeights,
): SensorLogRow[] {
  const athleteById = new Map(athletes.map((a) => [a.id, a]));
  return entries.map((entry) => {
    const athlete = athleteById.get(entry.athleteId);
    const { loads } = normalizeRecord(entry);
    const { fused, coverage } = fuseLoads(loads, weights);
    return {
      key: `${entry.sessionId}:${entry.athleteId}`,
      date: entry.date,
      athleteName: athlete?.name ?? entry.athleteId,
      position: athlete?.position ?? '—',
      sessionType: entry.sessionType,
      durationMin: entry.durationMin,
      distance: entry.gps?.distance_m,
      hsr: entry.gps?.hsr_m,
      sprints: entry.gps?.sprints,
      avgHr: entry.hr?.avg_bpm,
      playerLoad: entry.imu?.player_load_au,
      rpe: entry.rpe?.rpe_cr10,
      loads,
      fused,
      coverage,
    };
  });
}

function compareValues(a: string | number | null | undefined, b: string | number | null | undefined) {
  if (a === b) return 0;
  if (a === undefined || a === null) return 1; // empty values always at the end
  if (b === undefined || b === null) return -1;
  return a < b ? -1 : 1;
}

export function filterAndSortRows(
  rows: SensorLogRow[],
  query: string,
  sessionType: SessionFilter,
  sort: SortState,
): SensorLogRow[] {
  const q = query.trim().toLowerCase();
  const filtered = rows.filter(
    (row) =>
      (sessionType === 'all' || row.sessionType === sessionType) &&
      (q === '' || row.athleteName.toLowerCase().includes(q)),
  );
  const factor = sort.dir === 'asc' ? 1 : -1;
  return filtered.sort((a, b) => {
    const result = compareValues(a[sort.key], b[sort.key]);
    return a[sort.key] == null || b[sort.key] == null ? result : result * factor;
  });
}

export interface LogSummary {
  records: number;
  athletes: number;
  totalDistanceKm: number;
  meanLoad: number | null;
  meanCoverage: number;
}

export function summarize(rows: SensorLogRow[]): LogSummary {
  let distance = 0;
  let loadSum = 0;
  let loadCount = 0;
  let coverage = 0;
  const athletes = new Set<string>();
  for (const row of rows) {
    athletes.add(row.athleteName);
    distance += row.distance ?? 0;
    coverage += row.coverage;
    if (row.fused !== null) {
      loadSum += row.fused;
      loadCount += 1;
    }
  }
  return {
    records: rows.length,
    athletes: athletes.size,
    totalDistanceKm: distance / 1000,
    meanLoad: loadCount > 0 ? loadSum / loadCount : null,
    meanCoverage: rows.length > 0 ? coverage / rows.length : 0,
  };
}
