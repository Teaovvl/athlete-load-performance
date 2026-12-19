import type { User } from '@/core/domain/types';

interface UserMenuProps {
  user: User;
  onLogout: () => void;
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  return (
    <div className="user-menu">
      <div className="user-menu__avatar" aria-hidden="true">
        {user.name
          .split(' ')
          .map((part) => part[0])
          .join('')}
      </div>
      <div className="user-menu__info">
        <span className="user-menu__name">{user.name}</span>
        <span className="user-menu__role">{user.role}</span>
      </div>
      <button type="button" className="button button--ghost" onClick={onLogout}>
        Log out
      </button>
    </div>
  );
}
