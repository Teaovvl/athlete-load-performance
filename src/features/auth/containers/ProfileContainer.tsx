import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { ProfileForm } from '../components/ProfileForm';
import {
  selectCurrentUser,
  selectProfileError,
  selectProfileStatus,
  updateProfile,
} from '../model/authSlice';

export function ProfileContainer() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const status = useAppSelector(selectProfileStatus);
  const error = useAppSelector(selectProfileError);
  if (!user) return null;

  return (
    <ProfileForm
      user={user}
      isSaving={status === 'loading'}
      error={status === 'failed' ? error : null}
      saved={status === 'succeeded'}
      onSave={(name) => void dispatch(updateProfile(name))}
    />
  );
}
