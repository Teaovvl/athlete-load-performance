import { useCallback, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { useEnsureLoaded } from '@/shared/hooks/useEnsureLoaded';
import { Spinner } from '@/shared/ui';
import { restoreSession, selectCurrentUser, selectIsAuthenticated, selectRestoreStatus } from '../model/authSlice';

/** Route guard: renders children only for an authenticated user. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectCurrentUser);
  const restoreStatus = useAppSelector(selectRestoreStatus);

  // A token saved in a previous visit is validated once against /auth/me.
  const restore = useCallback(() => void dispatch(restoreSession()), [dispatch]);
  useEnsureLoaded(isAuthenticated ? restoreStatus : 'succeeded', restore);

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!user) return <Spinner label="Restoring session…" />;
  return <>{children}</>;
}
