/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { fileURLToPath, URL } from 'node:url';

/**
 * Modes:
 * - default build: production bundle (used by Lighthouse);
 * - `--mode profile`: production bundle with React's profiling build, so that
 *   <Profiler> reports render durations (used by scripts/measure.mjs).
 * ANALYZE=<name> writes a treemap of the bundle to docs/performance/bundle-<name>.html.
 */
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    process.env.ANALYZE
      ? visualizer({
          filename: `docs/performance/bundle-${process.env.ANALYZE}.html`,
          template: 'treemap',
          gzipSize: true,
          title: `Bundle: ${process.env.ANALYZE} version`,
        })
      : null,
  ],
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      ...(mode === 'profile' ? [{ find: /^react-dom$/, replacement: 'react-dom/profiling' }] : []),
    ],
  },
  build: mode === 'profile' ? { outDir: 'dist-profile' } : {},
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}));
