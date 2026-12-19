import { useState, type FormEvent } from 'react';

interface LoginFormProps {
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (email: string, password: string) => void;
}

/** Presenter: renders the form, knows nothing about Redux or the API. */
export function LoginForm({ isSubmitting, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('coach@team.io');
  const [password, setPassword] = useState('coach123');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="field">
        <span>Password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
      <p className="hint">Demo account: coach@team.io / coach123</p>
    </form>
  );
}
