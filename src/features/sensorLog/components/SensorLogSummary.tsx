import { memo } from 'react';
import { StatTile } from '@/shared/ui';
import type { LogSummary } from '../lib/rows';

export const SensorLogSummary = memo(function SensorLogSummary({ summary }: { summary: LogSummary }) {
  return (
    <div className="kpis log-kpis">
      <StatTile label="Records" value={summary.records.toLocaleString('en-US')} />
      <StatTile label="Athletes" value={String(summary.athletes)} />
      <StatTile label="Total distance" value={`${Math.round(summary.totalDistanceKm).toLocaleString('en-US')} km`} />
      <StatTile label="Mean load index" value={summary.meanLoad === null ? '—' : summary.meanLoad.toFixed(0)} />
      <StatTile label="Data coverage" value={`${Math.round(summary.meanCoverage * 100)}%`} />
    </div>
  );
});
