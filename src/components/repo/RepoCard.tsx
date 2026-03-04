import type { Repo } from '../../types';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';
import { getTailwindColorClasses } from '../../utils/tagColors';

interface RepoCardProps {
  repo: Repo & {
    trend?: {
      diff: number;
      percentage: number;
      direction: 'up' | 'down' | 'stable';
    };
    tags?: Array<{ id: string; name: string; color: string }>;
  };
  viewMode?: 'grid' | 'list';
  onClick: () => void;
}

export function RepoCard({ repo, viewMode = 'grid', onClick }: RepoCardProps) {
  const trendIcons = {
    up: '↑',
    down: '↓',
    stable: '−',
  };

  const trendColors = {
    up: 'text-green-600 dark:text-green-400',
    down: 'text-red-600 dark:text-red-400',
    stable: 'text-gray-400',
  };

  if (viewMode === 'list') {
    return (
      <div
        onClick={onClick}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow cursor-pointer"
      >
        <div className="flex items-center gap-4">
          <img
            src={repo.owner.avatar_url}
            alt={repo.owner.login}
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
              {repo.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {repo.owner.login}
            </p>
          </div>
          <div className="flex items-center gap-6">
            {repo.language && (
              <span className="text-sm text-gray-600 dark:text-gray-300">
                {repo.language}
              </span>
            )}
            <div className="text-sm text-gray-600 dark:text-gray-300">
              ⭐ {repo.stargazers_count.toLocaleString()}
            </div>
            {repo.trend && (
              <div className={clsx('text-sm font-medium', trendColors[repo.trend.direction])}>
                {trendIcons[repo.trend.direction]} {repo.trend.diff > 0 ? '+' : ''}
                {repo.trend.diff.toFixed(0)}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <img
            src={repo.owner.avatar_url}
            alt={repo.owner.login}
            className="w-10 h-10 rounded-full"
          />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {repo.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {repo.owner.login}
            </p>
          </div>
        </div>
        {repo.trend && (
          <div
            className={clsx(
              'text-sm font-medium px-2 py-1 rounded',
              repo.trend.direction === 'up' && 'bg-green-100 dark:bg-green-900/30',
              repo.trend.direction === 'down' && 'bg-red-100 dark:bg-red-900/30',
              repo.trend.direction === 'stable' && 'bg-gray-100 dark:bg-gray-800',
              trendColors[repo.trend.direction]
            )}
          >
            {trendIcons[repo.trend.direction]} {repo.trend.diff > 0 ? '+' : ''}
            {repo.trend.percentage.toFixed(1)}%
          </div>
        )}
      </div>

      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2 min-h-[2.5rem]">
        {repo.description || 'No description provided'}
      </p>

      {repo.tags && repo.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {repo.tags.map((tag) => (
            <span
              key={tag.id}
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getTailwindColorClasses(tag.color)}`}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {repo.language && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
              {repo.language}
            </span>
          )}
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ⭐ {repo.stargazers_count.toLocaleString()}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            🔱 {repo.forks_count.toLocaleString()}
          </span>
        </div>

        <span className="text-xs text-gray-400 dark:text-gray-500">
          {formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}
