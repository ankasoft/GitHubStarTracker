import { useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { githubApi } from '../../services/github';
import { useAuthStore } from '../../stores/authStore';
import { useTranslation } from 'react-i18next';

const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID || '';
const GITHUB_REDIRECT_URI = import.meta.env.VITE_GITHUB_REDIRECT_URI || '';

export function GitHubLogin() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const login = useAuthStore((state) => state.login);

  const handleLogin = () => {
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(GITHUB_REDIRECT_URI)}&scope=repo user:read`;
    window.location.href = githubAuthUrl;
  };

  const handleCallback = async (code: string) => {
    try {
      const response = await fetch('/api/github/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) throw new Error('Auth failed');

      const { token, user } = await response.json();
      githubApi.setToken(token);
      login(token, user);
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      alert(t('errors.authFailed'));
    }
  };

  // Handle OAuth callback
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  if (code && !window.location.pathname.includes('callback')) {
    handleCallback(code);
    window.history.replaceState({}, '', window.location.pathname);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center p-8">
        <div className="mb-8">
          <svg
            className="w-20 h-20 mx-auto text-gray-900 dark:text-white"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
        </div>

        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          {t('landing.title')}
        </h1>

        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          {t('landing.subtitle')}
        </p>

        <Button onClick={handleLogin} size="lg" className="gap-2">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
          {t('landing.cta')}
        </Button>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              ⭐ {t('landing.features.tracking')}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {t('landing.features.trackingDesc')}
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              📄 {t('landing.features.readme')}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {t('landing.features.readmeDesc')}
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              🔍 {t('landing.features.similar')}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {t('landing.features.similarDesc')}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t('landing.privacy')}
          </p>
        </div>
      </div>
    </div>
  );
}
