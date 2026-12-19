import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatShortDate } from '@/shared/lib/dates';
import type { AcwrThresholds } from '@/shared/lib/workload';
import { RISK_COLORS, SERIES_COLORS } from '../lib/chartTheme';
import type { AthleteDailyPoint } from '../model/selectors';

interface AcwrChartProps {
  data: AthleteDailyPoint[];
  thresholds: AcwrThresholds;
}

/** ACWR over time on top of the risk zones defined in Settings. */
export function AcwrChart({ data, thresholds }: AcwrChartProps) {
  const visible = data.filter((p) => p.acwr !== null);
  // Upper bound rounded up to the next 0.5 so that the axis has clean ticks.
  const max = Math.ceil(Math.max(2, ...visible.map((p) => p.acwr as number)) * 2) / 2;
  const ticks = Array.from({ length: max * 2 + 1 }, (_, i) => i / 2);
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={visible} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <ReferenceArea y1={0} y2={thresholds.low} fill={RISK_COLORS.low} fillOpacity={0.35} />
        <ReferenceArea y1={thresholds.low} y2={thresholds.elevated} fill={RISK_COLORS.optimal} fillOpacity={0.35} />
        <ReferenceArea y1={thresholds.elevated} y2={thresholds.high} fill={RISK_COLORS.elevated} fillOpacity={0.35} />
        <ReferenceArea y1={thresholds.high} y2={max} fill={RISK_COLORS.high} fillOpacity={0.35} />
        <XAxis dataKey="date" tickFormatter={formatShortDate} minTickGap={24} fontSize={12} />
        <YAxis domain={[0, max]} ticks={ticks} fontSize={12} />
        <Tooltip
          labelFormatter={(d) => formatShortDate(String(d))}
          formatter={(value) => [typeof value === 'number' ? value.toFixed(2) : value, 'ACWR']}
        />
        <Line dataKey="acwr" stroke={SERIES_COLORS.acwr} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
