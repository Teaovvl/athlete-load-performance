/**
 * Sensor log of the mock backend: two seasons of multimodal sensor records
 * for the whole squad (about 10,000 rows). It is the data-intensive dataset
 * used for performance profiling. Older seasons are generated once with their
 * own seeded generator, so the dashboard data of the main database stays the
 * same; the most recent weeks come from the main database.
 */
import type { SensorLogEntry, Session } from '@/core/domain/types';
import { addDays, todayISO } from '@/shared/lib/dates';
import {
  athletes,
  generateSensorRecord,
  HISTORY_DAYS,
  MICROCYCLE,
  mulberry32,
  sensorRecords,
  sessions,
  TYPE_PROFILE,
} from './db';

export const ARCHIVE_DAYS = 730;

let olderSeasons: SensorLogEntry[] | null = null;

function buildOlderSeasons(): SensorLogEntry[] {
  const rng = mulberry32(42);
  const today = todayISO();
  const rows: SensorLogEntry[] = [];
  for (let offset = ARCHIVE_DAYS - 1; offset >= HISTORY_DAYS; offset--) {
    const date = addDays(today, -offset);
    const type = MICROCYCLE[new Date(date).getDay()];
    if (!type) continue;
    const { intensity, duration } = TYPE_PROFILE[type];
    const session: Session = {
      id: `arch-${offset}`,
      date,
      title: type,
      type,
      durationMin: duration,
      athleteIds: [],
    };
    for (const athlete of athletes) {
      if (rng() < 0.05) continue; // absent: injury, illness, national team
      const record = generateSensorRecord(session, athlete, intensity * (0.85 + rng() * 0.3), rng);
      rows.push({ ...record, sessionType: type, durationMin: duration });
    }
  }
  return rows;
}

/** Full log: generated older seasons + the current weeks of the main database. */
export function getSensorLog(): SensorLogEntry[] {
  olderSeasons ??= buildOlderSeasons();
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  const recent = sensorRecords.flatMap((record) => {
    const session = sessionById.get(record.sessionId);
    return session ? [{ ...record, sessionType: session.type, durationMin: session.durationMin }] : [];
  });
  return [...olderSeasons, ...recent];
}
