import { useEffect, useState } from 'react';
import { githubApi } from '../services/github';
import { RepoGrid } from '../components/repo/RepoGrid';
import { RepoDetail } from '../components/repo/RepoDetail';
import { Loader } from '../components/common/Loader';
import type { Repo } from '../types';

export function Trending() {
  const [trendingRepos, setTrendingRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly'>('daily');
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null);

  useEffect(() => {
    async function fetchTrending() {
      setLoading(true);
      try {
        const query = 'stars:>1000';
        const results = await githubApi.searchRepos(query, selectedLanguage || undefined);
        setTrendingRepos(results.slice(0, 30));
      } catch (err) {
        console.error('Error fetching trending:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchTrending();
  }, [selectedLanguage, timeframe]);

  const languages = [
    '',
    'JavaScript',
    'TypeScript',
    'Python',
    'Rust',
    'Go',
    'Java',
    'C#',
    'C++',
    'HTML',
    'CSS',
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
          Trending Repositories
        </h1>

        <div className="flex flex-wrap gap-4">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang || 'All Languages'}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTimeframe('daily')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                timeframe === 'daily'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setTimeframe('weekly')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                timeframe === 'weekly'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              Weekly
            </button>
          </div>
        </div>
      </div>

      <RepoGrid repos={trendingRepos} onRepoClick={setSelectedRepo} />

      {selectedRepo && (
        <RepoDetail
          repo={selectedRepo}
          isOpen={!!selectedRepo}
          onClose={() => setSelectedRepo(null)}
        />
      )}
    </div>
  );
}
