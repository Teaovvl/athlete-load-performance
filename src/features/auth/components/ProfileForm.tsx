import { useState, type FormEvent } from 'react';
import type { User } from '@/core/domain/types';

interface ProfileFormProps {
  user: User;
  isSaving: boolean;
  error: string | null;
  saved: boolean;
  onSave: (name: string) => void;
}

export function ProfileForm({ user, isSaving, error, saved, onSave }: ProfileFormProps) {
  const [name, setName] = useState(user.name);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave(name);
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <label className="field">
        <span>Display name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="field">
        <span>Email</span>
        <input value={user.email} disabled />
      </label>
      <label className="field">
        <span>Role</span>
        <input value={user.role} disabled />
      </label>
      <label className="field">
        <span>Team</span>
        <input value={user.team} disabled />
      </label>
      <div className="form-actions">
        <button type="submit" className="button" disabled={isSaving || name.trim() === user.name}>
          {isSaving ? 'Saving…' : 'Save profile'}
        </button>
        {error && <span className="form-error">{error}</span>}
        {saved && !error && <span className="form-success">Saved</span>}
      </div>
    </form>
  );
}
