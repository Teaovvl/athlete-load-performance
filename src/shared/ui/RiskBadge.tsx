import type { RiskLevel } from '@/core/domain/types';

const LABELS: Record<RiskLevel, string> = {
  low: 'Under-training',
  optimal: 'Optimal',
  elevated: 'Elevated',
  high: 'High risk',
  unknown: 'No data',
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return <span className={`badge badge--${level}`}>{LABELS[level]}</span>;
}
