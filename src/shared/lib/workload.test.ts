import { describe, expect, it } from 'vitest';
import { classifyRisk, computeAcwr, DEFAULT_THRESHOLDS, rollingAcwr } from './workload';

describe('computeAcwr', () => {
  it('returns ratio 1 for a perfectly stable load', () => {
    const result = computeAcwr(Array(28).fill(100));
    expect(result.ratio).toBeCloseTo(1);
  });

  it('detects a spike in the last week', () => {
    const loads = [...Array(21).fill(100), ...Array(7).fill(200)];
    // acute = 200, chronic = (21*100 + 7*200) / 28 = 125
    expect(computeAcwr(loads).ratio).toBeCloseTo(1.6);
  });

  it('returns null when there is no chronic load', () => {
    expect(computeAcwr(Array(28).fill(0)).ratio).toBeNull();
  });
});

describe('rollingAcwr', () => {
  it('is null until 28 days of history are available', () => {
    const series = rollingAcwr(Array(30).fill(50));
    expect(series.slice(0, 27).every((v) => v === null)).toBe(true);
    expect(series[27]).toBeCloseTo(1);
  });
});

describe('classifyRisk', () => {
  it.each([
    [null, 'unknown'],
    [0.6, 'low'],
    [1.0, 'optimal'],
    [1.4, 'elevated'],
    [1.7, 'high'],
  ] as const)('ratio %s -> %s', (ratio, expected) => {
    expect(classifyRisk(ratio, DEFAULT_THRESHOLDS)).toBe(expected);
  });
});
