import { RepoCard } from './RepoCard';
import type { Repo } from '../../types';

interface RepoListProps {
  repos: (Repo & {
    trend?: {
      diff: number;
      percentage: number;
      direction: 'up' | 'down' | 'stable';
    };
  })[];
  onRepoClick: (repo: Repo) => void;
}

export function RepoList({ repos, onRepoClick }: RepoListProps) {
  return (
    <div className="space-y-3">
      {repos.map((repo) => (
        <RepoCard
          key={repo.id}
          repo={repo}
          viewMode="list"
          onClick={() => onRepoClick(repo)}
        />
      ))}
    </div>
  );
}
