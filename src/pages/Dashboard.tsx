import { useEffect, useState, useMemo } from 'react';
import { useRepoStore } from '../stores/repoStore';
import { useAuthStore } from '../stores/authStore';
import { githubApi } from '../services/github';
import { saveRepos, updateRepoLastChecked, getPreviousStarCount, getTags, getTagsForRepo } from '../services/db';
import { RepoGrid } from '../components/repo/RepoGrid';
import { RepoList } from '../components/repo/RepoList';
import { RepoDetail } from '../components/repo/RepoDetail';
import { GridSkeleton, ListSkeleton } from '../components/common/Skeleton';
import { Loader } from '../components/common/Loader';
import { Button } from '../components/common/Button';
import { useUIStore } from '../stores/uiStore';
import { useToast } from '../components/common/Toast';
import { useTranslation } from 'react-i18next';
import type { Repo } from '../types';

export function Dashboard() {
  const { t } = useTranslation();
  const toast = useToast();
  const { token } = useAuthStore();
  const { repos, loading, error, setRepos, setLoading, setError, setLastSync } =
    useRepoStore();
  const { viewMode } = useUIStore();
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [allTags, setAllTags] = useState<Array<{ id: string; name: string; color: string }>>([]);
  const [repoTags, setRepoTags] = useState<Record<string, Array<{ id: string; name: string; color: string }>>>({});
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const fetchRepos = async (showToast = false) => {
    if (!token) return;

    setLoading(true);
    try {
      githubApi.setToken(token);
      const starredRepos = await githubApi.getAllStarredRepos();

      for (const repo of starredRepos) {
        const prevStars = await getPreviousStarCount(repo.full_name);
        if (prevStars !== null) {
          const diff = repo.stargazers_count - prevStars;
          (repo as any).previousStars = prevStars;
          (repo as any).trend = {
            diff,
            percentage: prevStars > 0 ? (diff / prevStars) * 100 : 0,
            direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable',
          };
        }
        await updateRepoLastChecked(repo.full_name, repo.stargazers_count);
      }

      setRepos(starredRepos);
      await saveRepos(starredRepos);
      setLastSync(new Date());
      
      if (showToast) {
        toast.success('Repositories synced successfully');
      }
    } catch (err) {
      console.error('Error fetching repos:', err);
      setError('Failed to fetch repositories');
      toast.error('Failed to sync repositories');
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
    }
  };

  useEffect(() => {
    if (token && repos.length === 0) {
      fetchRepos();
    }
  }, [token]);

  useEffect(() => {
    const loadTags = async () => {
      const tags = await getTags();
      setAllTags(tags.map((t) => ({ id: t.id, name: t.name, color: t.color })));
      
      const repoTagMap: Record<string, Array<{ id: string; name: string; color: string }>> = {};
      for (const repo of repos) {
        const tags = await getTagsForRepo(repo.id.toString());
        repoTagMap[repo.id.toString()] = tags.map((t) => ({ id: t.id, name: t.name, color: t.color }));
      }
      setRepoTags(repoTagMap);
    };
    
    if (repos.length > 0) {
      loadTags();
    }
  }, [repos]);

  const languages = useMemo(() => {
    const langs = new Set(repos.map((r) => r.language).filter(Boolean));
    return Array.from(langs) as string[];
  }, [repos]);

  const filteredRepos = useMemo(() => {
    return repos.filter((repo) => {
      const matchesSearch =
        repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        repo.owner.login.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLanguage = !selectedLanguage || repo.language === selectedLanguage;
      
      const matchesTag = !selectedTag || (repoTags[repo.id.toString()]?.some(t => t.id === selectedTag));

      return matchesSearch && matchesLanguage && matchesTag;
    });
  }, [repos, searchQuery, selectedLanguage, selectedTag, repoTags]);

  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalStarChange = repos.reduce(
    (sum, r: any) => sum + (r.trend?.diff || 0),
    0
  );

  if (isInitialLoad && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {t('dashboard.title')}
          </h1>
          <Button onClick={() => fetchRepos(true)} disabled={loading}>
            {loading ? t('common.loading') : t('dashboard.syncNow')}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('dashboard.stats.totalRepos')}
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {repos.length}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('dashboard.stats.totalStars')}
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {totalStars.toLocaleString()}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {t('dashboard.stats.starChange')}
            </div>
            <div
              className={`text-2xl font-bold ${
                totalStarChange >= 0
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {totalStarChange >= 0 ? '+' : ''}
              {totalStarChange.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          <input
            type="text"
            placeholder={t('dashboard.filters.search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 min-w-64 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{t('dashboard.filters.language')}</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{t('dashboard.filters.tag')}</option>
            {allTags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => useUIStore.getState().setViewMode('grid')}
            >
              ⊞
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => useUIStore.getState().setViewMode('list')}
            >
              ☰
            </Button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg">
          {error}
        </div>
      )}

      {loading && repos.length > 0 ? (
        viewMode === 'grid' ? (
          <GridSkeleton />
        ) : (
          <ListSkeleton />
        )
      ) : filteredRepos.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            {repos.length === 0
              ? t('dashboard.noStars')
              : t('dashboard.empty')}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <RepoGrid repos={filteredRepos} onRepoClick={setSelectedRepo} repoTags={repoTags} />
      ) : (
        <RepoList repos={filteredRepos} onRepoClick={setSelectedRepo} repoTags={repoTags} />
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
