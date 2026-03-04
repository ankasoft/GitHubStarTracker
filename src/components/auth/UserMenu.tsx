import { Menu } from '@headlessui/react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { githubApi } from '../../services/github';
import clsx from 'clsx';

export function UserMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    githubApi.clearToken();
    logout();
    navigate('/');
  };

  if (!user) return null;

  return (
    <Menu as="div" className="relative">
      <Menu.Button className="flex items-center gap-2 hover:opacity-80">
        <img
          src={user.avatar_url}
          alt={user.login}
          className="w-8 h-8 rounded-full"
        />
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          {user.login}
        </span>
      </Menu.Button>

      <Menu.Items className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
        <div className="py-1">
          <Menu.Item>
            {({ active }) => (
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className={clsx(
                  'block px-4 py-2 text-sm',
                  active
                    ? 'bg-gray-100 dark:bg-gray-700'
                    : 'text-gray-700 dark:text-gray-200'
                )}
              >
                View Profile
              </a>
            )}
          </Menu.Item>

          <Menu.Item>
            {({ active }) => (
              <button
                onClick={handleLogout}
                className={clsx(
                  'block w-full text-left px-4 py-2 text-sm',
                  active
                    ? 'bg-gray-100 dark:bg-gray-700'
                    : 'text-gray-700 dark:text-gray-200'
                )}
              >
                Logout
              </button>
            )}
          </Menu.Item>
        </div>
      </Menu.Items>
    </Menu>
  );
}
