import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatShortDate } from '@/shared/lib/dates';
import { SERIES_COLORS } from '../lib/chartTheme';

export interface LoadTrendPoint {
  date: string;
  load?: number;
  acute?: number;
  chronic?: number;
  predicted?: number;
  band?: [number, number];
}

/** Daily fused load with acute/chronic averages and the 7-day forecast. */
export function LoadTrendChart({ data }: { data: LoadTrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatShortDate} minTickGap={24} fontSize={12} />
        <YAxis fontSize={12} />
        <Tooltip
          labelFormatter={(d) => formatShortDate(String(d))}
          formatter={(value, name) => [
            Array.isArray(value) ? `${value[0]}–${value[1]}` : typeof value === 'number' ? Math.round(value) : value,
            name,
          ]}
        />
        <Legend />
        <Bar dataKey="load" name="Daily fused load" fill={SERIES_COLORS.load} />
        <Line dataKey="acute" name="Acute (7-day mean)" stroke={SERIES_COLORS.acute} dot={false} strokeWidth={2} />
        <Line dataKey="chronic" name="Chronic (28-day mean)" stroke={SERIES_COLORS.chronic} dot={false} strokeWidth={2} />
        <Area
          dataKey="band"
          name="Forecast interval"
          stroke="none"
          fill={SERIES_COLORS.forecast}
          fillOpacity={0.15}
        />
        <Line
          dataKey="predicted"
          name="Forecast"
          stroke={SERIES_COLORS.forecast}
          strokeDasharray="6 4"
          strokeWidth={2}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
