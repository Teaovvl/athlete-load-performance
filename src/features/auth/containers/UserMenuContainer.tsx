import { useAppDispatch, useAppSelector } from '@/shared/hooks/store';
import { UserMenu } from '../components/UserMenu';
import { logout, selectCurrentUser } from '../model/authSlice';

export function UserMenuContainer() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  if (!user) return null;
  return <UserMenu user={user} onLogout={() => dispatch(logout())} />;
}
