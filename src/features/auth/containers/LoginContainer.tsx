import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { LoginForm } from '../components/LoginForm';
import { login, selectLoginError, selectLoginStatus } from '../model/authSlice';

/** Container: connects the LoginForm presenter to the store. */
export function LoginContainer() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectLoginStatus);
  const error = useAppSelector(selectLoginError);

  const handleSubmit = useCallback(
    (email: string, password: string) => {
      void dispatch(login({ email, password }));
    },
    [dispatch],
  );

  return <LoginForm isSubmitting={status === 'loading'} error={error} onSubmit={handleSubmit} />;
}
