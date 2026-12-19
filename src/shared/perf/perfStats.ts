/**
 * Small measurement helpers used while profiling the application.
 * - countRender: how many times a component function was called;
 * - recordCommit: onRender callback of React's <Profiler> (render duration).
 * The numbers are exposed on window.__perf so that the measurement script
 * (scripts/measure.mjs) and the browser console can read them.
 */
import type { ProfilerOnRenderCallback } from 'react';

export interface CommitSample {
  id: string;
  phase: string;
  actualDuration: number;
}

interface PerfStats {
  renders: Record<string, number>;
  commits: CommitSample[];
  reset: () => void;
}

const stats: PerfStats = {
  renders: {},
  commits: [],
  reset() {
    stats.renders = {};
    stats.commits = [];
  },
};

if (typeof window !== 'undefined') {
  (window as unknown as { __perf: PerfStats }).__perf = stats;
}

export function countRender(component: string): void {
  stats.renders[component] = (stats.renders[component] ?? 0) + 1;
}

export const recordCommit: ProfilerOnRenderCallback = (id, phase, actualDuration) => {
  stats.commits.push({ id, phase, actualDuration });
};
