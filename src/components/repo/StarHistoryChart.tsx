import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';

interface StarDataPoint {
  date: string;
  stars: number;
}

interface StarHistoryChartProps {
  history: StarDataPoint[];
  loading?: boolean;
}

export function StarHistoryChart({ history, loading }: StarHistoryChartProps) {
  const chartData = useMemo(() => {
    if (!history || history.length === 0) return [];

    return history
      .map((point) => ({
        date: format(new Date(point.date), 'MMM dd'),
        stars: point.stars,
      }))
      .reverse();
  }, [history]);

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">Loading chart...</div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="text-gray-500 dark:text-gray-400">
          No star history data available
        </div>
      </div>
    );
  }

  const maxStars = Math.max(...chartData.map((d) => d.stars));
  const minStars = Math.min(...chartData.map((d) => d.stars));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
          <XAxis
            dataKey="date"
            stroke="#6B7280"
            fontSize={12}
            tickMargin={8}
          />
          <YAxis
            stroke="#6B7280"
            fontSize={12}
            domain={[Math.floor(minStars * 0.95), Math.ceil(maxStars * 1.05)]}
            tickFormatter={(value: number) => value.toLocaleString()}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(31, 41, 55, 0.9)',
              border: '1px solid #374151',
              borderRadius: '0.5rem',
              color: '#F9FAFB',
            }}
            labelStyle={{ color: '#9CA3AF' }}
            formatter={(value: number | undefined) => [value?.toLocaleString() || '0', 'Stars']}
          />
          <Line
            type="monotone"
            dataKey="stars"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={{ fill: '#3B82F6', r: 4 }}
            activeDot={{ r: 6, fill: '#60A5FA' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
