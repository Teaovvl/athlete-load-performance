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
import { MODALITIES, MODALITY_LABELS } from '../lib/adapters';
import { MODALITY_COLORS, SERIES_COLORS } from '../lib/chartTheme';
import type { ModalitySessionPoint } from '../model/selectors';

/** Per-session load index of every sensor and the fused value. */
export function ModalityBreakdownChart({ data }: { data: ModalitySessionPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tickFormatter={formatShortDate} fontSize={12} />
        <YAxis fontSize={12} />
        <Tooltip
          labelFormatter={(d) => formatShortDate(String(d))}
          formatter={(value, name) => [typeof value === 'number' ? Math.round(value) : value, name]}
        />
        <Legend />
        {MODALITIES.map((m) => (
          <Bar key={m} dataKey={m} name={MODALITY_LABELS[m]} fill={MODALITY_COLORS[m]} fillOpacity={0.75} />
        ))}
        <Line dataKey="fused" name="Fused index" stroke={SERIES_COLORS.fused} strokeWidth={2} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
