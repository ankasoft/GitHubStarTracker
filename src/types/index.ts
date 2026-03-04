export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  hireable: boolean | null;
  bio: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
}

export interface Repo {
  id: number;
  node_id: string;
  name: string;
  full_name: string;
  private: boolean;
  owner: GitHubUser;
  html_url: string;
  description: string | null;
  fork: boolean;
  url: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  homepage: string | null;
  size: number;
  stargazers_count: number;
  watchers_count: number;
  language: string | null;
  forks_count: number;
  open_issues_count: number;
  master_branch: string | null;
  default_branch: string;
  topics: string[];
  lastChecked?: string;
}

export interface StarHistory {
  id: string;
  repoId: string;
  stars: number;
  timestamp: string;
}

export interface StarTrend {
  diff: number;
  percentage: number;
  direction: 'up' | 'down' | 'stable';
}

export interface RepoWithTrend extends Repo {
  lastChecked: string;
  previousStars: number;
  trend: StarTrend;
}

export interface UserPreferences {
  id: string;
  theme: 'light' | 'dark' | 'system';
  language: string;
  refreshInterval: number;
  lastSync?: string;
}

export interface FollowingData {
  id: string;
  username: string;
  starredRepos: string[];
  lastFetched: string;
}

export interface SimilarRepo {
  repo: Repo;
  similarityScore: number;
  matchReasons: string[];
}

export interface RepoTag {
  id: string;
  name: string;
  color: string;
  repoIds: string[];
}
