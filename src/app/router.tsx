import { createBrowserRouter } from 'react-router-dom';
import { RequireAuth } from '@/features/auth';
import AthleteDetailPage from '@/pages/AthleteDetailPage';
import AthletesPage from '@/pages/AthletesPage';
import DashboardPage from '@/pages/DashboardPage';
import LoginPage from '@/pages/LoginPage';
import NotFoundPage from '@/pages/NotFoundPage';
import SensorLogPage from '@/pages/SensorLogPage';
import SessionsPage from '@/pages/SessionsPage';
import SettingsPage from '@/pages/SettingsPage';
import { AppLayout } from './layout/AppLayout';

// Initial version: every page (and every library it uses) is imported
// eagerly, so the whole application is shipped in one JavaScript bundle.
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
