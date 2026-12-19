import { useCallback, useMemo } from 'react';
import { selectThresholds } from '@/features/settings';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { useEnsureLoaded } from '@/shared/hooks/useEnsureLoaded';
import { round } from '@/shared/lib/workload';
import { AsyncView, Card, EmptyState, RiskBadge, StatTile } from '@/shared/ui';
import { AcwrChart } from '../components/AcwrChart';
import { LoadTrendChart, type LoadTrendPoint } from '../components/LoadTrendChart';
import { useSensorData } from '../hooks/useSensorData';
import { makeSelectAthleteSeries, selectForecastEntry, selectTeamSummary } from '../model/selectors';
import { fetchForecast } from '../model/workloadSlice';

/** Workload history, ACWR and 7-day forecast of one athlete. */
export function AthleteLoadContainer({ athleteId }: { athleteId: string }) {
  const dispatch = useAppDispatch();
  const sensor = useSensorData();
  const selectSeries = useMemo(makeSelectAthleteSeries, []);
  const series = useAppSelector((state) => selectSeries(state, athleteId));
  const summary = useAppSelector(selectTeamSummary).find((s) => s.athleteId === athleteId);
  const thresholds = useAppSelector(selectThresholds);
  const forecast = useAppSelector((state) => selectForecastEntry(state, athleteId));

  const loadForecast = useCallback(() => void dispatch(fetchForecast(athleteId)), [dispatch, athleteId]);
  useEnsureLoaded(forecast.status, loadForecast);

  const trend = useMemo<LoadTrendPoint[]>(() => {
    const history: LoadTrendPoint[] = series.slice(-28).map((p) => ({
      date: p.date,
      load: p.load,
      acute: p.acute,
      chronic: p.chronic,
    }));
    const future: LoadTrendPoint[] = (forecast.data?.points ?? []).map((p) => ({
      date: p.date,
      predicted: p.predicted,
      band: [p.lower, p.upper],
    }));
    return [...history, ...future];
  }, [series, forecast.data]);

  return (
    <AsyncView status={sensor.status} error={sensor.error} onRetry={sensor.reload}>
      {!summary ? (
        <EmptyState message="No sensor data for this athlete." />
      ) : (
        <div className="stack">
          <div className="kpis">
            <StatTile label="ACWR" value={summary.acwr === null ? '—' : round(summary.acwr).toFixed(2)} />
            <StatTile label="Acute load (7 d)" value={Math.round(summary.acute)} />
            <StatTile label="Chronic load (28 d)" value={Math.round(summary.chronic)} />
            <div className="stat-tile">
              <span className="stat-tile__label">Status</span>
              <RiskBadge level={summary.risk} />
            </div>
            <StatTile label="Data coverage" value={`${Math.round(summary.coverage * 100)}%`} />
          </div>

          <Card title="Fused workload and 7-day forecast">
            <LoadTrendChart data={trend} />
            {forecast.status === 'loading' && <p className="hint">Loading forecast…</p>}
            {forecast.status === 'failed' && (
              <p className="form-error">
                Forecast unavailable: {forecast.error}{' '}
                <button type="button" className="link-button" onClick={loadForecast}>
                  retry
                </button>
              </p>
            )}
            {forecast.data && <p className="hint">Model: {forecast.data.model}</p>}
          </Card>

          <Card title="Acute:Chronic Workload Ratio">
            <AcwrChart data={series} thresholds={thresholds} />
          </Card>
        </div>
      )}
    </AsyncView>
  );
}
