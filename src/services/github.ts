import axios from 'axios';
import type { GitHubUser, Repo } from '../types';

const BASE_URL = 'https://api.github.com';

export class GitHubAPI {
  private token: string | null = null;

  constructor(token?: string) {
    this.token = token || null;
  }

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async request<T>(endpoint: string): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await axios.get(`${BASE_URL}${endpoint}`, {
      headers,
    });

    return response.data as T;
  }

  async getAuthenticatedUser(): Promise<GitHubUser> {
    return this.request('/user');
  }

  async getStarredRepos(page = 1, perPage = 100): Promise<Repo[]> {
    const repos = await this.request<Repo[]>(
      `/user/starred?page=${page}&per_page=${perPage}`
    );
    return repos;
  }

  async getAllStarredRepos(): Promise<Repo[]> {
    let page = 1;
    const allRepos: Repo[] = [];
    let hasMore = true;

    while (hasMore) {
      const repos = await this.getStarredRepos(page, 100);
      if (repos.length === 0) {
        hasMore = false;
      } else {
        allRepos.push(...repos);
        page++;
      }
    }

    return allRepos;
  }

  async getUserStarredRepos(username: string, page = 1, perPage = 100): Promise<Repo[]> {
    return this.request<Repo[]>(
      `/users/${username}/starred?page=${page}&per_page=${perPage}`
    );
  }

  async getRepo(owner: string, repo: string): Promise<Repo> {
    return this.request<Repo>(`/repos/${owner}/${repo}`);
  }

  async getRepoReadme(owner: string, repo: string): Promise<string> {
    const response = await axios.get(
      `${BASE_URL}/repos/${owner}/${repo}/readme`,
      {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          ...(this.token && { Authorization: `Bearer ${this.token}` }),
        },
        responseType: 'json',
      }
    );

    // GitHub returns base64 encoded content
    if (response.data.content) {
      return atob(response.data.content);
    }
    return '';
  }

  async getRepoTopics(owner: string, repo: string): Promise<string[]> {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.mercy-preview+json',
    };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    const response = await axios.get(`${BASE_URL}/repos/${owner}/${repo}/topics`, {
      headers,
    });
    return response.data.names || [];
  }

  async getFollowing(username: string): Promise<GitHubUser[]> {
    return this.request<GitHubUser[]>(`/users/${username}/following`);
  }

  async searchRepos(query: string, language?: string): Promise<Repo[]> {
    let q = query;
    if (language) {
      q += ` language:${language}`;
    }
    const response = await this.request<{ items: Repo[] }>(
      `/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc`
    );
    return response.items;
  }
}

export const githubApi = new GitHubAPI();
