import { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import ReactMarkdown from 'react-markdown';
import type { Repo } from '../../types';
import { SimilarRepos } from './SimilarRepos';
import { StarHistoryChart } from './StarHistoryChart';
import { TagManager } from './TagManager';
import { formatDistanceToNow } from 'date-fns';
import { githubApi } from '../../services/github';
import { Loader } from '../common/Loader';
import { useAuthStore } from '../../stores/authStore';
import { useTranslation } from 'react-i18next';

interface RepoDetailProps {
  repo: Repo;
  isOpen: boolean;
  onClose: () => void;
}

export function RepoDetail({ repo, isOpen, onClose }: RepoDetailProps) {
  const { t } = useTranslation();
  const { token } = useAuthStore();
  const [readme, setReadme] = useState<string>('');
  const [loadingReadme, setLoadingReadme] = useState(false);
  const [activeTab, setActiveTab] = useState<'readme' | 'similar' | 'stats'>('readme');

  useEffect(() => {
    if (isOpen && repo) {
      setLoadingReadme(true);
      githubApi.setToken(token || '');
      githubApi
        .getRepoReadme(repo.owner.login, repo.name)
        .then((content) => setReadme(content))
        .catch(console.error)
        .finally(() => setLoadingReadme(false));
    }
  }, [isOpen, repo, token]);

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-5xl transform overflow-hidden rounded-2xl bg-white dark:bg-gray-900 p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <Dialog.Title
                      as="h2"
                      className="text-2xl font-bold text-gray-900 dark:text-white"
                    >
                      {repo.name}
                    </Dialog.Title>
                    <p className="text-gray-500 dark:text-gray-400">
                      {repo.owner.login}
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    ✕
                  </button>
                </div>

                {repo.description && (
                  <p className="text-gray-600 dark:text-gray-300 mb-6">
                    {repo.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                    ⭐ {repo.stargazers_count.toLocaleString()} {t('repo.stars')}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                    🔱 {repo.forks_count.toLocaleString()} {t('repo.forks')}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-300">
                    ⚠️ {repo.open_issues_count.toLocaleString()} {t('repo.issues')}
                  </div>
                  {repo.language && (
                    <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                      {repo.language}
                    </span>
                  )}
                </div>

                {repo.topics.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {repo.topics.map((topic) => (
                      <span
                        key={topic}
                        className="px-3 py-1 text-sm rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                      >
                        #{topic}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tags
                  </h3>
                  <TagManager repoId={repo.id.toString()} />
                </div>

                <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setActiveTab('readme')}
                    className={`px-4 py-2 font-medium transition-colors ${
                      activeTab === 'readme'
                        ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {t('repo.readme')}
                  </button>
                  <button
                    onClick={() => setActiveTab('similar')}
                    className={`px-4 py-2 font-medium transition-colors ${
                      activeTab === 'similar'
                        ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {t('repo.similarRepos')}
                  </button>
                  <button
                    onClick={() => setActiveTab('stats')}
                    className={`px-4 py-2 font-medium transition-colors ${
                      activeTab === 'stats'
                        ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    📈 Stats
                  </button>
                </div>

                <div className="max-h-96 overflow-y-auto">
                  {activeTab === 'readme' ? (
                    loadingReadme ? (
                      <Loader />
                    ) : readme ? (
                      <div className="prose dark:prose-invert max-w-none prose-headings:text-gray-900 dark:prose-headings:text-white prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:text-gray-800 dark:prose-code:text-gray-200">
                        <ReactMarkdown
                          components={{
                            code: ({ node, className, children, ...props }) => {
                              const match = /language-(\w+)/.exec(className || '');
                              return match ? (
                                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                                  <code className={className} {...props}>
                                    {children}
                                  </code>
                                </pre>
                              ) : (
                                <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded" {...props}>
                                  {children}
                                </code>
                              );
                            },
                            img: ({ node, ...props }) => (
                              <img {...props} className="max-w-full h-auto rounded-lg" />
                            ),
                            table: ({ node, ...props }) => (
                              <div className="overflow-x-auto">
                                <table {...props} className="min-w-full border border-gray-200 dark:border-gray-700" />
                              </div>
                            ),
                            th: ({ node, ...props }) => (
                              <th {...props} className="border border-gray-200 dark:border-gray-700 px-3 py-2 bg-gray-100 dark:bg-gray-800" />
                            ),
                            td: ({ node, ...props }) => (
                              <td {...props} className="border border-gray-200 dark:border-gray-700 px-3 py-2" />
                            ),
                          }}
                        >
                          {readme}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400">No README available</p>
                    )
                  ) : activeTab === 'similar' ? (
                    <SimilarRepos currentRepo={repo} />
                  ) : (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                          Star History
                        </h3>
                        <StarHistoryChart
                          history={[
                            { date: repo.created_at, stars: 0 },
                            { date: new Date().toISOString(), stars: repo.stargazers_count },
                          ]}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {t('repo.lastUpdated')}:{' '}
                    {formatDistanceToNow(new Date(repo.updated_at), { addSuffix: true })}
                  </span>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {t('repo.viewOnGitHub')}
                  </a>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
