import { create } from 'zustand';
import type { Repo, StarTrend } from '../types';

interface RepoState {
  repos: (Repo & { lastChecked?: string; previousStars?: number; trend?: StarTrend })[];
  loading: boolean;
  error: string | null;
  lastSync: Date | null;
  setRepos: (repos: Repo[]) => void;
  updateRepoStars: (repoId: string, stars: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setLastSync: (date: Date) => void;
  clearRepos: () => void;
}

export const useRepoStore = create<RepoState>((set) => ({
  repos: [],
  loading: false,
  error: null,
  lastSync: null,
  setRepos: (repos) => set({ repos }),
  updateRepoStars: (repoId, stars) =>
    set((state) => ({
      repos: state.repos.map((repo) =>
        repo.full_name === repoId
          ? {
              ...repo,
              stargazers_count: stars,
              lastChecked: new Date().toISOString(),
              previousStars: repo.stargazers_count,
              trend: {
                diff: stars - repo.stargazers_count,
                percentage:
                  repo.stargazers_count > 0
                    ? ((stars - repo.stargazers_count) / repo.stargazers_count) * 100
                    : 0,
                direction:
                  stars > repo.stargazers_count
                    ? 'up'
                    : stars < repo.stargazers_count
                      ? 'down'
                      : 'stable',
              } as StarTrend,
            }
          : repo
      ),
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setLastSync: (date) => set({ lastSync: date }),
  clearRepos: () => set({ repos: [] }),
}));
