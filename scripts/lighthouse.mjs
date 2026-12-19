/**
 * Lighthouse measurements (Task 1, Task 3 and Task 4).
 *
 * Usage: npm run build && npm run preview          (in one terminal)
 *        npm run lighthouse -- --label initial      (in another)
 *
 * Audits two pages with Lighthouse's default (mobile) settings: simulated slow
 * 4G network and 4x CPU slowdown, which makes loading problems visible:
 *  - /login: the first page a user opens (initial bundle size matters most);
 *  - /sensor-log: the data-intensive page (opened after logging in).
 * HTML reports go to docs/performance/lighthouse/, key metrics to
 * docs/performance/lighthouse-<label>.json.
 */
import lighthouse from 'lighthouse';
import { chromium } from 'playwright';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const BASE = arg('url', 'http://localhost:4173');
const LABEL = arg('label', 'current');
const PORT = 9223;

const context = await chromium.launchPersistentContext(await mkdtemp(join(tmpdir(), 'lh-')), {
  executablePath: process.env.CHROME_PATH,
  args: [`--remote-debugging-port=${PORT}`],
});

async function audit(path) {
  const { lhr, report } = await lighthouse(
    `${BASE}${path}`,
    { port: PORT, output: 'html', onlyCategories: ['performance'], disableStorageReset: true },
  );
  const a = lhr.audits;
  const scripts = a['network-requests'].details.items.filter((r) => r.resourceType === 'Script');
  return {
    report,
    metrics: {
      score: Math.round(lhr.categories.performance.score * 100),
      fcpMs: Math.round(a['first-contentful-paint'].numericValue),
      lcpMs: Math.round(a['largest-contentful-paint'].numericValue),
      tbtMs: Math.round(a['total-blocking-time'].numericValue),
      speedIndexMs: Math.round(a['speed-index'].numericValue),
      jsFiles: scripts.length,
      jsTransferKb: Math.round(scripts.reduce((s, r) => s + r.transferSize, 0) / 1024),
      jsSizeKb: Math.round(scripts.reduce((s, r) => s + r.resourceSize, 0) / 1024),
      jsBootupMs: Math.round(a['bootup-time'].numericValue),
    },
  };
}

await mkdir('docs/performance/lighthouse', { recursive: true });
const results = {};

const login = await audit('/login');
results.login = login.metrics;
await writeFile(`docs/performance/lighthouse/${LABEL}-login.html`, login.report);

// log in once in the same browser profile, then audit the data-intensive page
const page = context.pages()[0] ?? (await context.newPage());
await page.goto(`${BASE}/login`);
await page.getByRole('button', { name: /sign in/i }).click();
await page.waitForURL(`${BASE}/`);
const log = await audit('/sensor-log');
results.sensorLog = log.metrics;
await writeFile(`docs/performance/lighthouse/${LABEL}-sensor-log.html`, log.report);

await context.close();
await writeFile(`docs/performance/lighthouse-${LABEL}.json`, JSON.stringify(results, null, 2));
console.table(results);
