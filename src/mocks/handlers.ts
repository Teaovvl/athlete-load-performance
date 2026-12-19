/**
 * REST API of the mock backend (Mock Service Worker).
 * The frontend calls these endpoints with ordinary fetch(), exactly as it
 * would call a real server; replacing the mock with a real backend requires
 * no change in the application code.
 */
import { delay, http, HttpResponse } from 'msw';
import type { Forecast, Session, SessionType } from '@/core/domain/types';
import { addDays, todayISO } from '@/shared/lib/dates';
import {
  addSession,
  athletes,
  HISTORY_DAYS,
  nextSessionId,
  sensorRecords,
  sessions,
  trueDailyLoad,
  users,
} from './db';
import { getSensorLog } from './archive';

const API = '/api';

function simulatedError(request: Request) {
  if (request.headers.get('X-Simulate-Error') === '1') {
    return HttpResponse.json(
      { message: 'Simulated server error (demo mode is enabled in Settings)' },
      { status: 500 },
    );
  }
  return null;
}

function currentUser(request: Request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '');
  return users.find((u) => token === `mock-token-${u.id}`) ?? null;
}

const unauthorized = () => HttpResponse.json({ message: 'Session expired, please log in' }, { status: 401 });
const latency = () => delay(400 + Math.random() * 500);

export const handlers = [
  /* ---------- auth ---------- */
  http.post(`${API}/auth/login`, async ({ request }) => {
    await latency();
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = users.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
    if (!user) return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    const { password: _omit, ...publicUser } = user;
    void _omit;
    return HttpResponse.json({ token: `mock-token-${user.id}`, user: publicUser });
  }),

  http.get(`${API}/auth/me`, async ({ request }) => {
    await latency();
    const user = currentUser(request);
    if (!user) return unauthorized();
    const { password: _omit, ...publicUser } = user;
    void _omit;
    return HttpResponse.json(publicUser);
  }),

  http.put(`${API}/auth/me`, async ({ request }) => {
    await latency();
    const user = currentUser(request);
    if (!user) return unauthorized();
    const error = simulatedError(request);
    if (error) return error;
    const { name } = (await request.json()) as { name: string };
    if (!name?.trim()) return HttpResponse.json({ message: 'Name must not be empty' }, { status: 400 });
    user.name = name.trim();
    const { password: _omit, ...publicUser } = user;
    void _omit;
    return HttpResponse.json(publicUser);
  }),

  /* ---------- athletes ---------- */
  http.get(`${API}/athletes`, async ({ request }) => {
    await latency();
    if (!currentUser(request)) return unauthorized();
    return simulatedError(request) ?? HttpResponse.json(athletes);
  }),

  /* ---------- sessions ---------- */
  http.get(`${API}/sessions`, async ({ request }) => {
    await latency();
    if (!currentUser(request)) return unauthorized();
    const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));
    return simulatedError(request) ?? HttpResponse.json(sorted);
  }),

  http.post(`${API}/sessions`, async ({ request }) => {
    await latency();
    if (!currentUser(request)) return unauthorized();
    const error = simulatedError(request);
    if (error) return error;

    const body = (await request.json()) as Omit<Session, 'id'> & { intensity?: number };
    if (!body.title?.trim() || body.athleteIds.length === 0 || body.durationMin <= 0) {
      return HttpResponse.json({ message: 'Title, duration and at least one athlete are required' }, { status: 400 });
    }
    const session: Session = {
      id: nextSessionId(),
      date: body.date,
      title: body.title.trim(),
      type: body.type as SessionType,
      durationMin: body.durationMin,
      athleteIds: body.athleteIds,
    };
    addSession(session, body.intensity);
    return HttpResponse.json(session, { status: 201 });
  }),

  /* ---------- multimodal sensor data ---------- */
  http.get(`${API}/sensor-data`, async ({ request }) => {
    await latency();
    if (!currentUser(request)) return unauthorized();
    return simulatedError(request) ?? HttpResponse.json(sensorRecords);
  }),

  /* ---------- sensor log (two seasons, ~10,000 rows) ---------- */
  http.get(`${API}/sensor-log`, async ({ request }) => {
    await latency();
    if (!currentUser(request)) return unauthorized();
    return simulatedError(request) ?? HttpResponse.json(getSensorLog());
  }),

  /* ---------- load forecast (placeholder for the dissertation model) ---------- */
  http.get(`${API}/athletes/:id/forecast`, async ({ request, params }) => {
    await latency();
    if (!currentUser(request)) return unauthorized();
    const error = simulatedError(request);
    if (error) return error;

    const athleteId = String(params.id);
    const history = trueDailyLoad.get(athleteId);
    if (!history) return HttpResponse.json({ message: 'Athlete not found' }, { status: 404 });

    // Exponentially weighted mean of the last 14 days, projected over the
    // planned micro-cycle. The real fusion/forecast model will replace this.
    const today = todayISO();
    let ewma = 0;
    for (let i = Math.min(13, HISTORY_DAYS - 1); i >= 0; i--) {
      ewma = 0.25 * (history.get(addDays(today, -i)) ?? 0) + 0.75 * ewma;
    }
    const plan = [0, 0.45, 1, 1, 1, 0.8, 1.45]; // Sun..Sat
    const weeklyMean = ewma * 7 / plan.reduce((a, b) => a + b, 0);
    const forecast: Forecast = {
      athleteId,
      model: 'EWMA baseline (mock) — to be replaced by the multimodal fusion model',
      horizonDays: 7,
      points: Array.from({ length: 7 }, (_, i) => {
        const date = addDays(today, i + 1);
        const predicted = Math.round(weeklyMean * plan[new Date(date).getDay()]);
        return { date, predicted, lower: Math.round(predicted * 0.85), upper: Math.round(predicted * 1.15) };
      }),
    };
    return HttpResponse.json(forecast);
  }),
];
