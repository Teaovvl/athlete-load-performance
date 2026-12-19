import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { RequireAuth } from '@/features/auth';
import LoginPage from '@/pages/LoginPage';
import { AppLayout } from './layout/AppLayout';

// Route-level code splitting: React.lazy turns every page into a separate
// JavaScript chunk that is downloaded only when the user opens that page.
// While a chunk is loading, the <Suspense> in AppLayout.tsx shows a spinner.
// The login page is the entry point and stays in the main bundle: loading it
// lazily added one more network round trip before the first screen
// (LCP 0.76 s -> 2.47 s, see docs/performance/lighthouse-step3-all-lazy.json).
const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const AthletesPage = lazy(() => import('@/pages/AthletesPage'));
const AthleteDetailPage = lazy(() => import('@/pages/AthleteDetailPage'));
const SessionsPage = lazy(() => import('@/pages/SessionsPage'));
const SensorLogPage = lazy(() => import('@/pages/SensorLogPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'athletes', element: <AthletesPage /> },
      { path: 'athletes/:athleteId', element: <AthleteDetailPage /> },
      { path: 'sessions', element: <SessionsPage /> },
      { path: 'sensor-log', element: <SensorLogPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
