import type { Modality, RiskLevel } from '@/core/domain/types';

export const MODALITY_COLORS: Record<Modality, string> = {
  gps: '#3b82f6',
  hr: '#ef4444',
  imu: '#8b5cf6',
  rpe: '#f59e0b',
};

export const SERIES_COLORS = {
  load: '#94a3b8',
  acute: '#0ea5e9',
  chronic: '#334155',
  fused: '#0f172a',
  forecast: '#10b981',
  acwr: '#0f172a',
};

export const RISK_COLORS: Record<RiskLevel, string> = {
  low: '#93c5fd',
  optimal: '#86efac',
  elevated: '#fcd34d',
  high: '#fca5a5',
  unknown: '#e2e8f0',
};
