import { useCallback } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useRepoStore } from '../stores/repoStore';
import { githubApi } from '../services/github';
import { saveRepos, getStarHistory, updateRepoLastChecked } from '../services/db';
import type { StarTrend } from '../types';

export function useRepos() {
  const { token } = useAuthStore();
  const { repos, setRepos, setLoading, setError, setLastSync } = useRepoStore();

  const fetchRepos = useCallback(async () => {
    if (!token) return { repos: [], error: 'Not authenticated' };

    setLoading(true);
    try {
      githubApi.setToken(token);
      const starredRepos = await githubApi.getAllStarredRepos();

      // Update each repo with star history
      const reposWithHistory = await Promise.all(
        starredRepos.map(async (repo) => {
          const history = await getStarHistory(repo.full_name, 2);
          let trend: StarTrend | undefined;

          if (history.length >= 2) {
            const currentStars = repo.stargazers_count;
            const previousStars = history[1].stars;
            const diff = currentStars - previousStars;

            trend = {
              diff,
              percentage: previousStars > 0 ? (diff / previousStars) * 100 : 0,
              direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable',
            };
          }

          await updateRepoLastChecked(repo.full_name, repo.stargazers_count);

          return {
            ...repo,
            lastChecked: new Date().toISOString(),
            trend,
          };
        })
      );

      setRepos(reposWithHistory);
      await saveRepos(reposWithHistory);
      setLastSync(new Date());

      setLoading(false);
      return { repos: reposWithHistory, error: null };
    } catch (error) {
      console.error('Error fetching repos:', error);
      setError('Failed to fetch repositories');
      setLoading(false);
      return { repos: [], error: 'Failed to fetch repositories' };
    }
  }, [token, setRepos, setError, setLoading, setLastSync]);

  return { repos, fetchRepos };
}
