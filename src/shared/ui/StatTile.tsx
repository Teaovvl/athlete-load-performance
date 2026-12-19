interface StatTileProps {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'default' | 'good' | 'warning' | 'danger';
}

export function StatTile({ label, value, hint, tone = 'default' }: StatTileProps) {
  return (
    <div className={`stat-tile stat-tile--${tone}`}>
      <span className="stat-tile__label">{label}</span>
      <span className="stat-tile__value">{value}</span>
      {hint && <span className="stat-tile__hint">{hint}</span>}
    </div>
  );
}
