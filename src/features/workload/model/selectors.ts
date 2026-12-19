import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '@/app/store';
import type { Modality, RiskLevel } from '@/core/domain/types';
import { selectFusionWeights, selectThresholds } from '@/features/settings';
import { lastNDates, todayISO } from '@/shared/lib/dates';
import { classifyRisk, computeAcwr, mean, rollingAcwr } from '@/shared/lib/workload';
import { MODALITIES } from '../lib/adapters';
import { fuseLoads } from '../lib/fusion';

/** Length of the analysed history, days (28-day chronic window + 2 weeks to display). */
export const ANALYSIS_DAYS = 42;

export const selectWorkloadStatus = (state: RootState) => state.workload.status;
export const selectWorkloadError = (state: RootState) => state.workload.error;
export const selectWorkloadLastUpdated = (state: RootState) => state.workload.lastUpdated;
const selectRecords = (state: RootState) => state.workload.records;

export const selectForecastEntry = (state: RootState, athleteId: string) =>
  state.workload.forecasts[athleteId] ?? { status: 'idle' as const, error: null, data: null };

export interface FusedRecord {
  sessionId: string;
  athleteId: string;
  date: string;
  loads: Partial<Record<Modality, number>>;
  fused: number | null;
  coverage: number;
}

/** Recomputed only when the records or the fusion weights change (memoised). */
export const selectFusedRecords = createSelector([selectRecords, selectFusionWeights], (records, weights) =>
  records.map<FusedRecord>((r) => ({ ...r, ...fuseLoads(r.loads, weights) })),
);

export const selectAnalysisDates = createSelector([selectRecords], () => lastNDates(todayISO(), ANALYSIS_DAYS));

/** athleteId -> fused load per calendar day (rest days = 0), aligned with selectAnalysisDates. */
export const selectDailyLoadByAthlete = createSelector(
  [selectFusedRecords, selectAnalysisDates],
  (records, dates) => {
    const index = new Map(dates.map((d, i) => [d, i]));
    const result: Record<string, number[]> = {};
    for (const r of records) {
      const i = index.get(r.date);
      if (i === undefined || r.fused === null) continue;
      result[r.athleteId] ??= Array(dates.length).fill(0);
      result[r.athleteId][i] += r.fused;
    }
    return result;
  },
);

export interface AthleteWorkloadSummary {
  athleteId: string;
  acute: number;
  chronic: number;
  acwr: number | null;
  risk: RiskLevel;
  lastSessionLoad: number | null;
  coverage: number;
}

export const selectTeamSummary = createSelector(
  [selectDailyLoadByAthlete, selectFusedRecords, selectThresholds],
  (dailyByAthlete, records, thresholds): AthleteWorkloadSummary[] =>
    Object.entries(dailyByAthlete).map(([athleteId, daily]) => {
      const { acute, chronic, ratio } = computeAcwr(daily);
      const own = records.filter((r) => r.athleteId === athleteId);
      const last = own.reduce<(typeof own)[number] | null>(
        (latest, r) => (latest === null || r.date > latest.date ? r : latest),
        null,
      );
      return {
        athleteId,
        acute,
        chronic,
        acwr: ratio,
        risk: classifyRisk(ratio, thresholds),
        lastSessionLoad: last?.fused ?? null,
        coverage: mean(own.map((r) => r.coverage)),
      };
    }),
);

export const selectTeamKpis = createSelector([selectTeamSummary], (summary) => {
  const withRatio = summary.filter((s) => s.acwr !== null);
  return {
    monitored: summary.length,
    avgAcwr: withRatio.length ? mean(withRatio.map((s) => s.acwr as number)) : null,
    atRisk: summary.filter((s) => s.risk === 'high' || s.risk === 'elevated').length,
    underTraining: summary.filter((s) => s.risk === 'low').length,
    coverage: mean(summary.map((s) => s.coverage)),
  };
});

export interface TeamDailyPoint {
  date: string;
  avgLoad: number;
  avgAcwr: number | null;
}

export const selectTeamDailySeries = createSelector(
  [selectDailyLoadByAthlete, selectAnalysisDates],
  (dailyByAthlete, dates): TeamDailyPoint[] => {
    const series = Object.values(dailyByAthlete);
    const acwrSeries = series.map(rollingAcwr);
    return dates.map((date, i) => {
      const ratios = acwrSeries.map((s) => s[i]).filter((v): v is number => v !== null);
      return {
        date,
        avgLoad: mean(series.map((s) => s[i])),
        avgAcwr: ratios.length ? mean(ratios) : null,
      };
    });
  },
);

export interface AthleteDailyPoint {
  date: string;
  load: number;
  acute: number;
  chronic: number;
  acwr: number | null;
}

/** Selector factory: each athlete page gets its own memoised selector instance. */
export const makeSelectAthleteSeries = () =>
  createSelector(
    [selectDailyLoadByAthlete, selectAnalysisDates, (_: RootState, athleteId: string) => athleteId],
    (dailyByAthlete, dates, athleteId): AthleteDailyPoint[] => {
      const daily = dailyByAthlete[athleteId];
      if (!daily) return [];
      const acwr = rollingAcwr(daily);
      return dates.map((date, i) => {
        const window = daily.slice(0, i + 1);
        return {
          date,
          load: daily[i],
          acute: mean(window.slice(-7)),
          chronic: mean(window.slice(-28)),
          acwr: acwr[i],
        };
      });
    },
  );

export interface ModalitySessionPoint extends Partial<Record<Modality, number>> {
  date: string;
  fused: number | null;
}

/** Last sessions of an athlete with the index of every modality and the fused value. */
export const makeSelectModalityBreakdown = () =>
  createSelector(
    [selectFusedRecords, (_: RootState, athleteId: string) => athleteId, (_: RootState, __: string, limit = 12) => limit],
    (records, athleteId, limit): ModalitySessionPoint[] =>
      records
        .filter((r) => r.athleteId === athleteId)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-limit)
        .map((r) => {
          const point: ModalitySessionPoint = { date: r.date, fused: r.fused };
          for (const m of MODALITIES) if (r.loads[m] !== undefined) point[m] = r.loads[m];
          return point;
        }),
  );
