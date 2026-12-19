import {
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
import type { TeamDailyPoint } from '../model/selectors';

export function TeamLoadChart({ data }: { data: TeamDailyPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatShortDate} minTickGap={24} fontSize={12} />
        <YAxis yAxisId="load" fontSize={12} />
        <YAxis yAxisId="acwr" orientation="right" domain={[0, 2]} fontSize={12} />
        <Tooltip
          labelFormatter={(d) => formatShortDate(String(d))}
          formatter={(value, name) => [typeof value === 'number' ? value.toFixed(name === 'Team ACWR' ? 2 : 0) : value, name]}
        />
        <Legend />
        <Bar yAxisId="load" dataKey="avgLoad" name="Mean fused load" fill={SERIES_COLORS.load} />
        <Line
          yAxisId="acwr"
          dataKey="avgAcwr"
          name="Team ACWR"
          stroke={SERIES_COLORS.acwr}
          dot={false}
          strokeWidth={2}
          connectNulls
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
