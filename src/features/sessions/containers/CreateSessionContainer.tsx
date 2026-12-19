import { useEffect, useState } from 'react';
import { useAthletes } from '@/features/athletes';
import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { AsyncView } from '@/shared/ui';
import type { NewSession } from '../api/sessionsApi';
import { SessionForm } from '../components/SessionForm';
import {
  createSession,
  resetCreateStatus,
  selectCreateError,
  selectCreateStatus,
} from '../model/sessionsSlice';

export function CreateSessionContainer() {
  const dispatch = useAppDispatch();
  const { athletes, status, error, reload } = useAthletes();
  const createStatus = useAppSelector(selectCreateStatus);
  const createError = useAppSelector(selectCreateError);
  // Changing the key remounts the form, which clears it after a successful save.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => () => void dispatch(resetCreateStatus()), [dispatch]);

  const handleSubmit = async (session: NewSession) => {
    const result = await dispatch(createSession(session));
    if (createSession.fulfilled.match(result)) setFormKey((k) => k + 1);
  };

  return (
    <AsyncView status={status} error={error} onRetry={reload}>
      <SessionForm
        key={formKey}
        athletes={athletes}
        isSubmitting={createStatus === 'loading'}
        error={createStatus === 'failed' ? createError : null}
        onSubmit={handleSubmit}
      />
      {createStatus === 'succeeded' && (
        <p className="form-success">Session saved. Sensor data and workload indicators were refreshed.</p>
      )}
    </AsyncView>
  );
}
