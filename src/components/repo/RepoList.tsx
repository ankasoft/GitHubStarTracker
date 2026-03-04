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
  repoTags?: Record<string, Array<{ id: string; name: string; color: string }>>;
  onRepoClick: (repo: Repo) => void;
}

export function RepoList({ repos, repoTags = {}, onRepoClick }: RepoListProps) {
  return (
    <div className="space-y-3">
      {repos.map((repo) => (
        <RepoCard
          key={repo.id}
          repo={{ ...repo, tags: repoTags[repo.id.toString()] || [] }}
          viewMode="list"
          onClick={() => onRepoClick(repo)}
        />
      ))}
    </div>
  );
}
