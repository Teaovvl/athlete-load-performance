/**
 * In-memory "database" of the mock backend.
 * Generates a deterministic 6-week history of sessions and multimodal sensor
 * data for one squad, so every run of the demo shows the same picture.
 * Data lives in memory only: a page reload restores the generated state.
 */
import type {
  Athlete,
  Position,
  SensorRecord,
  Session,
  SessionType,
  User,
} from '@/core/domain/types';
import { addDays, todayISO } from '@/shared/lib/dates';

/* ---------- deterministic random generator ---------- */
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(2026);
const between = (min: number, max: number) => min + rand() * (max - min);

/* ---------- users ---------- */
export const users: (User & { password: string })[] = [
  {
    id: 'u1',
    name: 'Alex Morgan',
    email: 'coach@team.io',
    password: 'coach123',
    role: 'coach',
    team: 'FC Demo U21',
  },
  {
    id: 'u2',
    name: 'Dana Lee',
    email: 'scientist@team.io',
    password: 'science123',
    role: 'sport-scientist',
    team: 'FC Demo U21',
  },
];

/* ---------- athletes ---------- */
const NAMES = [
  'Liam Carter', 'Noah Petrov', 'Ethan Brooks', 'Mason Silva', 'Lucas Novak',
  'Oliver Hayes', 'Arman Sadykov', 'Daniel Kim', 'Leo Fischer', 'Adam Rossi',
  'Timur Bekov', 'Samuel Grant', 'Victor Lima', 'Henry Walsh', 'Ivan Orlov', 'Max Becker',
];
const POSITIONS: Position[] = [
  'Goalkeeper', 'Defender', 'Defender', 'Defender', 'Defender', 'Midfielder', 'Midfielder',
  'Midfielder', 'Midfielder', 'Midfielder', 'Forward', 'Forward', 'Forward', 'Defender',
  'Midfielder', 'Goalkeeper',
];

export const athletes: Athlete[] = NAMES.map((name, i) => {
  const age = Math.round(between(18, 21));
  return {
    id: `a${i + 1}`,
    name,
    number: i + 1,
    position: POSITIONS[i],
    age,
    massKg: Math.round(between(68, 88)),
    maxHr: 208 - Math.round(0.7 * age),
  };
});

/**
 * Individual scenarios that make the demo meaningful:
 * - a load spike during the last week (high ACWR);
 * - a managed, reduced load during the last week (low ACWR, under-training);
 * - return to play after two weeks of injury (ACWR rises although the
 *   absolute load is moderate: the classic "return-to-play spike").
 */
const SPIKE_ATHLETES = new Set(['a4', 'a8', 'a12']);
const REDUCED_ATHLETES = new Set(['a6', 'a10']);
const RETURNING_ATHLETES = new Set(['a15']);

/* ---------- sessions and sensor data ---------- */
export const sessions: Session[] = [];
export const sensorRecords: SensorRecord[] = [];

export const TYPE_PROFILE: Record<SessionType, { intensity: number; duration: number }> = {
  recovery: { intensity: 0.45, duration: 45 },
  training: { intensity: 1, duration: 75 },
  match: { intensity: 1.45, duration: 95 },
};

/** Weekly micro-cycle indexed by day of week (0 = Sunday). */
export const MICROCYCLE: (SessionType | null)[] = [
  null, 'recovery', 'training', 'training', 'training', 'training', 'match',
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Produces the native payload of every sensor for one athlete in one session. */
export function generateSensorRecord(
  session: Session,
  athlete: Athlete,
  intensity: number,
  rng: () => number = rand,
): SensorRecord {
  const between = (min: number, max: number) => min + rng() * (max - min);
  const minutes = session.durationMin;
  const distance = minutes * between(85, 105) * (0.6 + 0.4 * intensity);
  const hsr = distance * 0.075 * intensity * between(0.8, 1.2);
  const sprints = Math.round(hsr / 40);

  // seconds in HR zones 1..5 shift towards higher zones with intensity
  const total = minutes * 60;
  const shares = [0.3, 0.27, 0.23, 0.14, 0.06].map((s, z) => s * intensity ** (z - 1.5));
  const shareSum = shares.reduce((a, b) => a + b, 0);
  const zones = shares.map((s) => Math.round((s / shareSum) * total)) as [
    number, number, number, number, number,
  ];

  const missing = () => rng() < 0.04; // a sensor occasionally fails

  return {
    sessionId: session.id,
    athleteId: athlete.id,
    date: session.date,
    gps: missing()
      ? undefined
      : {
          distance_m: Math.round(distance),
          hsr_m: Math.round(hsr),
          sprints,
          max_speed_kmh: Math.round(between(26, 33) * 10) / 10,
        },
    hr: missing()
      ? undefined
      : {
          avg_bpm: Math.round(athlete.maxHr * clamp(0.62 + 0.13 * intensity, 0.55, 0.9)),
          max_bpm: Math.round(athlete.maxHr * clamp(0.85 + 0.07 * intensity, 0.8, 1)),
          zones_sec: zones,
        },
    imu: missing()
      ? undefined
      : {
          player_load_au: Math.round((distance / 10) * between(0.9, 1.1)),
          accelerations: Math.round(minutes * 0.6 * intensity * between(0.8, 1.2)),
          decelerations: Math.round(minutes * 0.55 * intensity * between(0.8, 1.2)),
        },
    rpe: {
      rpe_cr10: Math.round(clamp(intensity * 5.5 * between(0.85, 1.15), 1, 10)),
      duration_min: minutes,
    },
  };
}

/** "True" internal load of the mock backend, used by its forecast endpoint. */
export const trueDailyLoad = new Map<string, Map<string, number>>();

function registerLoad(athleteId: string, date: string, intensity: number, minutes: number) {
  const perAthlete = trueDailyLoad.get(athleteId) ?? new Map<string, number>();
  perAthlete.set(date, (perAthlete.get(date) ?? 0) + (intensity * minutes * 100) / 75);
  trueDailyLoad.set(athleteId, perAthlete);
}

let sessionCounter = 0;
export function nextSessionId(): string {
  sessionCounter += 1;
  return `s${sessionCounter}`;
}

export function addSession(session: Session, intensityOverride?: number) {
  sessions.push(session);
  const base = TYPE_PROFILE[session.type].intensity;
  for (const athleteId of session.athleteIds) {
    const athlete = athletes.find((a) => a.id === athleteId);
    if (!athlete) continue;
    const intensity = (intensityOverride ?? base) * between(0.85, 1.15);
    sensorRecords.push(generateSensorRecord(session, athlete, intensity));
    registerLoad(athleteId, session.date, intensity, session.durationMin);
  }
}

export const HISTORY_DAYS = 42;

function seed() {
  const today = todayISO();
  for (let offset = HISTORY_DAYS - 1; offset >= 0; offset--) {
    const date = addDays(today, -offset);
    const type = MICROCYCLE[new Date(date).getDay()];
    if (!type) continue;
    const lastWeek = offset < 7;

    const injured = (id: string) => RETURNING_ATHLETES.has(id) && offset >= 7 && offset < 21;
    const participants = athletes.filter((a) => !injured(a.id));
    const session: Session = {
      id: nextSessionId(),
      date,
      type,
      title: type === 'match' ? 'League match' : type === 'recovery' ? 'Recovery session' : 'Team training',
      durationMin: TYPE_PROFILE[type].duration,
      athleteIds: participants.map((a) => a.id),
    };
    sessions.push(session);

    for (const athlete of participants) {
      let intensity = TYPE_PROFILE[type].intensity * between(0.85, 1.15);
      if (lastWeek && SPIKE_ATHLETES.has(athlete.id)) intensity *= 2;
      if (lastWeek && REDUCED_ATHLETES.has(athlete.id)) intensity *= 0.4;
      if (lastWeek && RETURNING_ATHLETES.has(athlete.id)) intensity *= 0.6;
      sensorRecords.push(generateSensorRecord(session, athlete, intensity));
      registerLoad(athlete.id, date, intensity, session.durationMin);
    }
  }
}

seed();
