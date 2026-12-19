/**
 * Domain model shared by the whole application.
 * Kept in the core layer because several features (athletes, sessions,
 * workload, alerts) reason about the same entities.
 */

export type Position = 'Goalkeeper' | 'Defender' | 'Midfielder' | 'Forward';

export interface Athlete {
  id: string;
  name: string;
  number: number;
  position: Position;
  age: number;
  massKg: number;
  maxHr: number;
}

export type SessionType = 'training' | 'match' | 'recovery';

export interface Session {
  id: string;
  date: string; // ISO date, yyyy-mm-dd
  title: string;
  type: SessionType;
  durationMin: number;
  athleteIds: string[];
}

export type UserRole = 'coach' | 'sport-scientist' | 'physician';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  team: string;
}

/** Sensor modalities captured for every athlete in every session. */
export type Modality = 'gps' | 'hr' | 'imu' | 'rpe';

/** Raw payload of a GPS tracker (external load). */
export interface RawGps {
  distance_m: number;
  hsr_m: number; // high-speed running > 19.8 km/h
  sprints: number;
  max_speed_kmh: number;
}

/** Raw payload of a heart-rate strap (internal load): seconds spent in HR zones 1..5. */
export interface RawHr {
  avg_bpm: number;
  max_bpm: number;
  zones_sec: [number, number, number, number, number];
}

/** Raw payload of an inertial measurement unit (accelerometer). */
export interface RawImu {
  player_load_au: number;
  accelerations: number;
  decelerations: number;
}

/** Subjective rating of perceived exertion (CR-10 scale). */
export interface RawRpe {
  rpe_cr10: number;
  duration_min: number;
}

/**
 * One sensor record as delivered by the API. Each modality has its own
 * native format; any of them may be missing (sensor not worn, battery, etc.).
 */
export interface SensorRecord {
  sessionId: string;
  athleteId: string;
  date: string;
  gps?: RawGps;
  hr?: RawHr;
  imu?: RawImu;
  rpe?: RawRpe;
}

/** One row of the sensor log: a sensor record with its session context. */
export interface SensorLogEntry extends SensorRecord {
  sessionType: SessionType;
  durationMin: number;
}

export interface ForecastPoint {
  date: string;
  predicted: number;
  lower: number;
  upper: number;
}

export interface Forecast {
  athleteId: string;
  model: string;
  horizonDays: number;
  points: ForecastPoint[];
}

export type RiskLevel = 'low' | 'optimal' | 'elevated' | 'high' | 'unknown';

/** Relative importance of each modality in the fused load index. */
export type FusionWeights = Record<Modality, number>;
