import { useEffect, useState, useMemo } from 'react';
import type { Repo, SimilarRepo } from '../../types';
import { githubApi } from '../../services/github';
import { useAuthStore } from '../../stores/authStore';
import { Loader } from '../common/Loader';

interface SimilarReposProps {
  currentRepo: Repo;
}

export function SimilarRepos({ currentRepo }: SimilarReposProps) {
  const { token } = useAuthStore();
  const [similarRepos, setSimilarRepos] = useState<SimilarRepo[]>([]);
  const [loading, setLoading] = useState(true);

  // Improved similarity scoring algorithm
  const calculateSimilarity = useMemo(() => {
    return (repo: Repo): { score: number; reasons: string[] } => {
      let score = 0;
      const reasons: string[] = [];

      // Language match (30 points)
      if (repo.language === currentRepo.language && repo.language) {
        score += 30;
        reasons.push(`Same language: ${repo.language}`);
      }

      // Topics overlap (40 points)
      if (repo.topics.length > 0 && currentRepo.topics.length > 0) {
        const commonTopics = repo.topics.filter((t) =>
          currentRepo.topics.includes(t)
        );
        if (commonTopics.length > 0) {
          const topicScore = Math.min(
            (commonTopics.length / Math.max(repo.topics.length, currentRepo.topics.length)) * 40,
            40
          );
          score += topicScore;
          reasons.push(`${commonTopics.length} matching topics`);
        }
      }

      // Description similarity (20 points)
      if (repo.description && currentRepo.description) {
        const repoWords = new Set(
          repo.description.toLowerCase().split(/\W+/).filter((w) => w.length > 3)
        );
        const currentWords = new Set(
          currentRepo.description.toLowerCase().split(/\W+/).filter((w) => w.length > 3)
        );
        const commonWords = Array.from(repoWords).filter((w) => currentWords.has(w));
        if (commonWords.length > 0) {
          const descScore = Math.min(commonWords.length * 4, 20);
          score += descScore;
          reasons.push('Similar description');
        }
      }

      // Repository size similarity (10 points)
      const sizeDiff = Math.abs(repo.size - currentRepo.size);
      const maxSize = Math.max(repo.size, currentRepo.size);
      if (maxSize > 0) {
        const sizeSimilarity = 1 - (sizeDiff / maxSize);
        if (sizeSimilarity > 0.5) {
          score += sizeSimilarity * 10;
          reasons.push('Similar project size');
        }
      }

      return { score, reasons };
    };
  }, [currentRepo]);

  useEffect(() => {
    async function findSimilarRepos() {
      if (!currentRepo) return;

      githubApi.setToken(token || '');

      try {
        let query = currentRepo.description || currentRepo.name;
        if (currentRepo.language) {
          query += ` language:${currentRepo.language}`;
        }

        const results = await githubApi.searchRepos(query, currentRepo.language || undefined);

        const scored = results
          .filter((r) => r.id !== currentRepo.id)
          .map((repo) => {
            const { score, reasons } = calculateSimilarity(repo);
            return {
              repo,
              similarityScore: score,
              matchReasons: reasons,
            };
          })
          .sort((a, b) => b.similarityScore - a.similarityScore)
          .slice(0, 8);

        setSimilarRepos(scored);
      } catch (error) {
        console.error('Error finding similar repos:', error);
      } finally {
        setLoading(false);
      }
    }

    findSimilarRepos();
  }, [currentRepo, token, calculateSimilarity]);

  if (loading) {
    return <Loader />;
  }

  if (similarRepos.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400">No similar repositories found</p>;
  }

  return (
    <div className="space-y-3">
      {similarRepos.map(({ repo, similarityScore, matchReasons }) => (
        <div
          key={repo.id}
          className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">
                {repo.name}
              </h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {repo.owner.login}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-blue-600 dark:text-blue-400">
                {similarityScore.toFixed(0)}% match
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                ⭐ {repo.stargazers_count.toLocaleString()}
              </div>
            </div>
          </div>

          {repo.description && (
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
              {repo.description}
            </p>
          )}

          {matchReasons.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {matchReasons.slice(0, 3).map((reason, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded"
                >
                  {reason}
                </span>
              ))}
            </div>
          )}

          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            View on GitHub →
          </a>
        </div>
      ))}
    </div>
  );
}
