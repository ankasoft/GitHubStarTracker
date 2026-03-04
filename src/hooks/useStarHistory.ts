import { useEffect, useState } from 'react';
import { getStarHistory } from '../services/db';

export interface StarDataPoint {
  date: string;
  stars: number;
}

export function useStarHistory(repoId: string, limit = 30) {
  const [history, setHistory] = useState<StarDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadHistory() {
      try {
        const records = await getStarHistory(repoId, limit);
        const dataPoints = records.map((record) => ({
          date: record.timestamp,
          stars: record.stars,
        }));
        setHistory(dataPoints);
        setError(null);
      } catch (err) {
        console.error('Error loading star history:', err);
        setError('Failed to load star history');
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [repoId, limit]);

  return { history, loading, error };
}
