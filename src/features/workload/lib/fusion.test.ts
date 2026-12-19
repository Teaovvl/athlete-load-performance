import { describe, expect, it } from 'vitest';
import type { SensorRecord } from '@/core/domain/types';
import { gpsAdapter } from './adapters/gpsAdapter';
import { hrAdapter } from './adapters/hrAdapter';
import { rpeAdapter } from './adapters/rpeAdapter';
import { fuseLoads, normalizeRecord } from './fusion';

const WEIGHTS = { gps: 0.3, hr: 0.25, imu: 0.25, rpe: 0.2 };

describe('sensor adapters', () => {
  it('computes session-RPE as rating x duration', () => {
    expect(rpeAdapter.toLoad({ rpe_cr10: 6, duration_min: 75 })).toBe(450);
  });

  it("computes Edwards' TRIMP from time in HR zones", () => {
    // 10 min in each zone -> 10 * (1+2+3+4+5) = 150
    expect(hrAdapter.toLoad({ avg_bpm: 150, max_bpm: 185, zones_sec: [600, 600, 600, 600, 600] })).toBe(150);
  });

  it('maps a typical session to an index close to 100', () => {
    const load = gpsAdapter.toLoad({ distance_m: 7000, hsr_m: 550, sprints: 13 , max_speed_kmh: 30 });
    expect((load / gpsAdapter.reference) * 100).toBeGreaterThan(90);
    expect((load / gpsAdapter.reference) * 100).toBeLessThan(110);
  });
});

describe('fuseLoads', () => {
  it('returns the weighted mean of available modalities', () => {
    const result = fuseLoads({ gps: 100, hr: 100, imu: 100, rpe: 100 }, WEIGHTS);
    expect(result.fused).toBeCloseTo(100);
    expect(result.coverage).toBeCloseTo(1);
  });

  it('renormalises weights when a sensor is missing', () => {
    const result = fuseLoads({ gps: 120, rpe: 80 }, WEIGHTS);
    // (120*0.3 + 80*0.2) / 0.5 = 104
    expect(result.fused).toBeCloseTo(104);
    expect(result.coverage).toBeCloseTo(0.5);
  });

  it('returns null when no modality is available', () => {
    expect(fuseLoads({}, WEIGHTS).fused).toBeNull();
  });
});

describe('normalizeRecord', () => {
  it('keeps only the modalities present in the raw record', () => {
    const record: SensorRecord = {
      sessionId: 's1',
      athleteId: 'a1',
      date: '2026-01-01',
      rpe: { rpe_cr10: 5, duration_min: 82 },
    };
    expect(Object.keys(normalizeRecord(record).loads)).toEqual(['rpe']);
  });
});
