import type { RiskLevel } from '@/core/domain/types';

/** ACWR zones (Gabbett, 2016). Configurable by the user in Settings. */
export interface AcwrThresholds {
  low: number; // below -> under-training
  elevated: number; // above -> elevated risk
  high: number; // above -> high risk ("danger zone")
}

export const DEFAULT_THRESHOLDS: AcwrThresholds = { low: 0.8, elevated: 1.3, high: 1.5 };

export const ACUTE_WINDOW_DAYS = 7;
export const CHRONIC_WINDOW_DAYS = 28;

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export interface AcwrResult {
  acute: number;
  chronic: number;
  ratio: number | null;
}

/**
 * Acute:Chronic Workload Ratio (rolling averages).
 * @param dailyLoads one value per calendar day, oldest first, rest days = 0
 */
export function computeAcwr(dailyLoads: number[]): AcwrResult {
  const acute = mean(dailyLoads.slice(-ACUTE_WINDOW_DAYS));
  const chronic = mean(dailyLoads.slice(-CHRONIC_WINDOW_DAYS));
  return { acute, chronic, ratio: chronic > 0 ? acute / chronic : null };
}

/** Rolling ACWR for every day of the series (null until enough history). */
export function rollingAcwr(dailyLoads: number[]): (number | null)[] {
  return dailyLoads.map((_, i) =>
    i + 1 < CHRONIC_WINDOW_DAYS ? null : computeAcwr(dailyLoads.slice(0, i + 1)).ratio,
  );
}

export function classifyRisk(ratio: number | null, t: AcwrThresholds): RiskLevel {
  if (ratio === null) return 'unknown';
  if (ratio > t.high) return 'high';
  if (ratio > t.elevated) return 'elevated';
  if (ratio < t.low) return 'low';
  return 'optimal';
}

export function round(value: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}
