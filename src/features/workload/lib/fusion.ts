import type { FusionWeights, Modality, SensorRecord } from '@/core/domain/types';
import { MODALITIES, normalizeModalities } from './adapters';

/** Sensor record after the adapters: one load index per available modality. */
export interface NormalizedRecord {
  sessionId: string;
  athleteId: string;
  date: string;
  loads: Partial<Record<Modality, number>>;
}

export function normalizeRecord(record: SensorRecord): NormalizedRecord {
  return {
    sessionId: record.sessionId,
    athleteId: record.athleteId,
    date: record.date,
    loads: normalizeModalities(record),
  };
}

export interface FusionResult {
  /** Fused load index, null if no modality is available. */
  fused: number | null;
  /** Share of the total weight that was actually available (data quality, 0..1). */
  coverage: number;
}

/**
 * Late (decision-level) fusion: weighted mean of the modality indices.
 * Missing modalities are skipped and the remaining weights are renormalised,
 * so a failed sensor does not turn the session load into zero.
 * This is the client-side baseline; the dissertation model will be served by
 * the backend through the same interface.
 */
export function fuseLoads(loads: Partial<Record<Modality, number>>, weights: FusionWeights): FusionResult {
  const totalWeight = MODALITIES.reduce((sum, m) => sum + weights[m], 0);
  let weightedSum = 0;
  let availableWeight = 0;
  for (const modality of MODALITIES) {
    const value = loads[modality];
    if (value === undefined || weights[modality] <= 0) continue;
    weightedSum += value * weights[modality];
    availableWeight += weights[modality];
  }
  return {
    fused: availableWeight > 0 ? weightedSum / availableWeight : null,
    coverage: totalWeight > 0 ? availableWeight / totalWeight : 0,
  };
}
