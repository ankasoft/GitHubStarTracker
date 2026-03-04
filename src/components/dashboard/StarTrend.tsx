import { formatNumber } from '../../utils/formatters';

interface StarTrendProps {
  current: number;
  previous: number;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function StarTrend({ current, previous, showPercentage = true, size = 'md' }: StarTrendProps) {
  const diff = current - previous;
  const percentage = previous > 0 ? (diff / previous) * 100 : 0;
  
  const trend = diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable';
  
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const trendIcons = {
    up: '↑',
    down: '↓',
    stable: '−',
  };

  const trendColors = {
    up: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30',
    down: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30',
    stable: 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800',
  };

  if (previous === 0) {
    return null;
  }

  return (
    <div
      className={`inline-flex items-center gap-1 px-2 py-1 rounded ${
        trendColors[trend]
      } ${sizeClasses[size]} font-medium`}
    >
      <span>{trendIcons[trend]}</span>
      <span>{diff > 0 ? '+' : ''}{formatNumber(diff)}</span>
      {showPercentage && (
        <span className="opacity-75">({percentage > 0 ? '+' : ''}{percentage.toFixed(1)}%)</span>
      )}
    </div>
  );
}
