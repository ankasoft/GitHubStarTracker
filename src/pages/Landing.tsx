import { GitHubLogin } from '../components/auth/GitHubLogin';
import { useAuthStore } from '../stores/authStore';
import { Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { githubApi } from '../services/github';

export function Landing() {
  const { isAuthenticated, token } = useAuthStore();

  useEffect(() => {
    if (token) {
      githubApi.setToken(token);
    }
  }, [token]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <GitHubLogin />;
}
