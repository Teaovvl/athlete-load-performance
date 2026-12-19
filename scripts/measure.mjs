/**
 * Rendering measurements of the sensor log (Task 1 and Task 4).
 *
 * Usage: npm run build:profile && npm run preview:profile   (in one terminal)
 *        npm run measure -- --label initial                 (in another)
 *
 * The script logs in, opens the sensor log and performs the same user actions
 * several times. For every action it records:
 *  - interaction time: from the browser event to the next frame being painted;
 *  - React render time: sum of <Profiler> actualDuration of the table;
 *  - rendered rows: how many SensorLogRow components React called.
 * It also records DOM size and JS heap after the page is open.
 * Results (median of all runs) are written to docs/performance/results-<label>.json.
 */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const BASE = arg('url', 'http://localhost:4174');
const LABEL = arg('label', 'current');
const RUNS = Number(arg('runs', '5'));

const median = (values) => {
  const v = [...values].sort((a, b) => a - b);
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};
const round = (x, d = 1) => Math.round(x * 10 ** d) / 10 ** d;

/** Installs listeners that measure "event -> next painted frame" in the page. */
async function installProbe(page) {
  await page.evaluate(() => {
    window.__marks = [];
    const probe = () => {
      const start = performance.now();
      // rAF fires before the next paint; the macrotask after it runs once the frame is painted.
      requestAnimationFrame(() => setTimeout(() => window.__marks.push(performance.now() - start), 0));
    };
    document.addEventListener('input', probe, true);
    document.addEventListener('click', probe, true);
  });
}

async function snapshot(page) {
  return page.evaluate(() => ({
    marks: window.__marks.length,
    rows: window.__perf.renders.SensorLogRow ?? 0,
    commits: window.__perf.commits.length,
  }));
}

/** Runs one user action and returns its metrics. */
async function measureAction(page, action) {
  const before = await snapshot(page);
  await action();
  await page.waitForFunction((n) => window.__marks.length > n, before.marks, { timeout: 120000 });
  await page.waitForTimeout(150);
  return page.evaluate((b) => {
    const commits = window.__perf.commits.slice(b.commits).filter((c) => c.id === 'SensorLogTable');
    return {
      interactionMs: window.__marks[b.marks],
      reactRenderMs: commits.reduce((sum, c) => sum + c.actualDuration, 0),
      renderedRows: (window.__perf.renders.SensorLogRow ?? 0) - b.rows,
    };
  }, before);
}

async function oneRun(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${BASE}/login`);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL(`${BASE}/`);
  await page.waitForTimeout(1500); // let the dashboard finish loading

  // --- open the sensor log: from data received to table painted ---
  await page.evaluate(() => {
    window.__perf.reset();
    window.__painted = null;
    const observer = new MutationObserver(() => {
      if (document.querySelector('[data-testid=row-count]')) {
        observer.disconnect();
        requestAnimationFrame(() => setTimeout(() => (window.__painted = performance.now()), 0));
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
  await page.getByRole('link', { name: 'Sensor log' }).click();
  await page.waitForFunction(() => window.__painted !== null, null, { timeout: 120000 });
  const open = await page.evaluate(() => {
    const response = performance
      .getEntriesByType('resource')
      .filter((e) => e.name.includes('/api/sensor-log'))
      .pop();
    const mount = window.__perf.commits.filter((c) => c.id === 'SensorLogTable');
    return {
      openRenderMs: window.__painted - response.responseEnd,
      openReactRenderMs: mount.reduce((s, c) => s + c.actualDuration, 0),
      openRenderedRows: window.__perf.renders.SensorLogRow ?? 0,
      domNodes: document.querySelectorAll('*').length,
      jsHeapMb: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null,
    };
  });

  await installProbe(page);
  const search = page.getByRole('searchbox', { name: 'Search by athlete' });

  // --- typing in the search box: "Samuel", one key at a time ---
  const typing = [];
  for (const ch of 'Samuel') {
    typing.push(await measureAction(page, () => search.press(ch === ch.toUpperCase() ? `Shift+${ch}` : ch)));
  }
  const clear = await measureAction(page, () => search.fill(''));
  const sort = await measureAction(page, () => page.getByRole('button', { name: /Distance, m/ }).click());
  const rows = page.locator('[data-testid=log-body] [role=row]');
  const select = await measureAction(page, () => rows.nth(3).click());
  const reselect = await measureAction(page, () => rows.nth(6).click());

  await page.close();
  const mean = (list, key) => list.reduce((s, x) => s + x[key], 0) / list.length;
  return {
    ...open,
    typingMs: mean(typing, 'interactionMs'),
    typingReactMs: mean(typing, 'reactRenderMs'),
    typingRows: mean(typing, 'renderedRows'),
    clearMs: clear.interactionMs,
    clearReactMs: clear.reactRenderMs,
    sortMs: sort.interactionMs,
    sortReactMs: sort.reactRenderMs,
    sortRows: sort.renderedRows,
    selectMs: (select.interactionMs + reselect.interactionMs) / 2,
    selectReactMs: (select.reactRenderMs + reselect.reactRenderMs) / 2,
    selectRows: (select.renderedRows + reselect.renderedRows) / 2,
  };
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-precise-memory-info'],
});
const runs = [];
for (let i = 0; i < RUNS; i++) {
  runs.push(await oneRun(browser));
  process.stdout.write(`run ${i + 1}/${RUNS} done\n`);
}
await browser.close();

const result = {};
for (const key of Object.keys(runs[0])) {
  const values = runs.map((r) => r[key]).filter((v) => v !== null);
  result[key] = values.length ? round(median(values)) : null;
}
await mkdir('docs/performance', { recursive: true });
await writeFile(
  `docs/performance/results-${LABEL}.json`,
  JSON.stringify({ label: LABEL, date: new Date().toISOString(), runs: RUNS, median: result, raw: runs }, null, 2),
);
console.table(result);
