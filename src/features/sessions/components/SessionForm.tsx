import { useState, type FormEvent } from 'react';
import type { Athlete, SessionType } from '@/core/domain/types';
import { todayISO } from '@/shared/lib/dates';
import type { NewSession } from '../api/sessionsApi';

interface SessionFormProps {
  athletes: Athlete[];
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (session: NewSession) => void;
}

const DEFAULT_DURATION: Record<SessionType, number> = { training: 75, match: 95, recovery: 45 };

/** Presenter with local form state only; the container decides what to do with the data. */
export function SessionForm({ athletes, isSubmitting, error, onSubmit }: SessionFormProps) {
  const [title, setTitle] = useState('Extra conditioning');
  const [type, setType] = useState<SessionType>('training');
  const [date, setDate] = useState(todayISO());
  const [durationMin, setDurationMin] = useState(DEFAULT_DURATION.training);
  const [intensity, setIntensity] = useState(1.6);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggleAthlete = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit({ title, type, date, durationMin, intensity, athleteIds: [...selected] });
  };

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label className="field">
          <span>Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label className="field">
          <span>Type</span>
          <select
            value={type}
            onChange={(e) => {
              const next = e.target.value as SessionType;
              setType(next);
              setDurationMin(DEFAULT_DURATION[next]);
            }}
          >
            <option value="training">Training</option>
            <option value="match">Match</option>
            <option value="recovery">Recovery</option>
          </select>
        </label>
        <label className="field">
          <span>Date</span>
          <input type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value)} required />
        </label>
        <label className="field">
          <span>Duration, min</span>
          <input
            type="number"
            min={10}
            max={150}
            value={durationMin}
            onChange={(e) => setDurationMin(Number(e.target.value))}
            required
          />
        </label>
        <label className="field">
          <span>Planned intensity: ×{intensity.toFixed(1)}</span>
          <input
            type="range"
            min={0.3}
            max={2.5}
            step={0.1}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
          />
          <small>1.0 = typical training session</small>
        </label>
      </div>

      <fieldset className="athlete-picker">
        <legend>
          Participants ({selected.size}){' '}
          <button
            type="button"
            className="link-button"
            onClick={() => setSelected(new Set(athletes.map((a) => a.id)))}
          >
            select all
          </button>{' '}
          <button type="button" className="link-button" onClick={() => setSelected(new Set())}>
            clear
          </button>
        </legend>
        {athletes.map((a) => (
          <label key={a.id} className="athlete-picker__item">
            <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggleAthlete(a.id)} />
            {a.number}. {a.name}
          </label>
        ))}
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="button" disabled={isSubmitting || selected.size === 0}>
          {isSubmitting ? 'Saving…' : 'Add session'}
        </button>
        {error && (
          <span className="form-error" role="alert">
            {error}
          </span>
        )}
      </div>
    </form>
  );
}
