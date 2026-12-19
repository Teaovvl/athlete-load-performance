import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { AlertsBellContainer } from '@/features/alerts';
import { UserMenuContainer } from '@/features/auth';
import { Spinner } from '@/shared/ui';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/athletes', label: 'Athletes' },
  { to: '/sessions', label: 'Sessions' },
  { to: '/sensor-log', label: 'Sensor log' },
  { to: '/settings', label: 'Settings' },
];

export function AppLayout() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">◎</span>
          <span>
            Athlete Load
            <br />
            Monitor
          </span>
        </div>
        <nav className="sidebar__nav">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="sidebar__link">
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <AlertsBellContainer />
          <UserMenuContainer />
        </header>
        <main className="content">
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
