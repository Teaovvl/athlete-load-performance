import { Navigate, useLocation } from 'react-router-dom';
import { LoginContainer, selectIsAuthenticated } from '@/features/auth';
import { useAppSelector } from '@/shared/hooks/store';

export default function LoginPage() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  if (isAuthenticated) return <Navigate to={from} replace />;

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Athlete Load Monitor</h1>
        <p className="page-header__subtitle">
          Multimodal sensor data fusion for workload monitoring in team sports
        </p>
        <LoginContainer />
      </div>
    </div>
  );
}
