import { RepoCard } from './RepoCard';
import type { Repo } from '../../types';

interface RepoGridProps {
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

export function RepoGrid({ repos, repoTags = {}, onRepoClick }: RepoGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {repos.map((repo) => (
        <RepoCard
          key={repo.id}
          repo={{ ...repo, tags: repoTags[repo.id.toString()] || [] }}
          viewMode="grid"
          onClick={() => onRepoClick(repo)}
        />
      ))}
    </div>
  );
}
