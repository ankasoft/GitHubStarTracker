import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { useUIStore } from './stores/uiStore';
import { initializeDB } from './services/db';
import { Landing } from './pages/Landing';
import { Dashboard } from './pages/Dashboard';
import { FollowingFeed } from './pages/FollowingFeed';
import { Trending } from './pages/Trending';
import { MainLayout } from './components/layout/MainLayout';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/Toast';
import './i18n/config';

function App() {
  const { isAuthenticated } = useAuthStore();
  const { theme } = useUIStore();

  useEffect(() => {
    initializeDB();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', isDark);
    }
  }, [theme]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        {isAuthenticated ? (
          <MainLayout>
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/following" element={<FollowingFeed />} />
              <Route path="/trending" element={<Trending />} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </MainLayout>
        ) : (
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </BrowserRouter>
      <ToastContainer position="top-right" />
    </ErrorBoundary>
  );
}

export default App;
