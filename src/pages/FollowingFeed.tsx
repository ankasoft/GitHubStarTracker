import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { githubApi } from '../services/github';
import { RepoGrid } from '../components/repo/RepoGrid';
import { RepoDetail } from '../components/repo/RepoDetail';
import { Loader } from '../components/common/Loader';
import type { Repo, GitHubUser } from '../types';

export function FollowingFeed() {
  const { token, user } = useAuthStore();
  const [following, setFollowing] = useState<GitHubUser[]>([]);
  const [starredRepos, setStarredRepos] = useState<(Repo & { starredBy: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null);

  useEffect(() => {
    async function fetchFollowing() {
      if (!token || !user) return;

      try {
        githubApi.setToken(token);
        const followingList = await githubApi.getFollowing(user.login);
        setFollowing(followingList);

        const allRepos: (Repo & { starredBy: string })[] = [];
        for (const followingUser of followingList.slice(0, 10)) {
          try {
            const repos = await githubApi.getUserStarredRepos(followingUser.login);
            repos.forEach((repo) => {
              allRepos.push({ ...repo, starredBy: followingUser.login });
            });
          } catch (err) {
            console.error(`Error fetching ${followingUser.login}'s stars:`, err);
          }
        }

        setStarredRepos(allRepos);
      } catch (err) {
        console.error('Error fetching following:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchFollowing();
  }, [token, user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Following Feed
      </h1>

      {following.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            You're not following anyone yet
          </p>
        </div>
      ) : (
        <div className="mb-6">
          <p className="text-gray-600 dark:text-gray-300">
            Repos starred by {following.length} users you follow
          </p>
        </div>
      )}

      {starredRepos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No starred repos from your following
          </p>
        </div>
      ) : (
        <RepoGrid repos={starredRepos} onRepoClick={setSelectedRepo} />
      )}

      {selectedRepo && (
        <RepoDetail
          repo={selectedRepo}
          isOpen={!!selectedRepo}
          onClose={() => setSelectedRepo(null)}
        />
      )}
    </div>
  );
}
