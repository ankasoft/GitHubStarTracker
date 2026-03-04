import Dexie, { type Table } from 'dexie';
import type { Repo, StarHistory, UserPreferences, FollowingData } from '../types';

class GitHubStarDB extends Dexie {
  repos!: Table<Repo, string>;
  starHistory!: Table<StarHistory, string>;
  userPreferences!: Table<UserPreferences, string>;
  followingData!: Table<FollowingData, string>;

  constructor() {
    super('GitHubStarTracker');
    
    this.version(1).stores({
      repos: 'id, name, owner, language, stars, lastChecked',
      starHistory: '++id, repoId, timestamp',
      userPreferences: 'id',
      followingData: 'id, username, lastFetched',
    });
  }
}

export const db = new GitHubStarDB();

export async function initializeDB() {
  await db.open();
  
  // Initialize default preferences if not exists
  const prefs = await db.userPreferences.get('settings');
  if (!prefs) {
    await db.userPreferences.add({
      id: 'settings',
      theme: 'system',
      language: 'en',
      refreshInterval: 0,
    });
  }
}

// Repo operations
export async function saveRepos(repos: Repo[]): Promise<void> {
  await db.repos.bulkPut(repos);
}

export async function getRepos(): Promise<Repo[]> {
  return await db.repos.toArray();
}

export async function getRepo(id: string): Promise<Repo | undefined> {
  return await db.repos.get(id);
}

export async function updateRepoLastChecked(id: string, stars: number): Promise<void> {
  await db.repos.update(id, { lastChecked: new Date().toISOString() });
  await saveStarHistory(id, stars);
}

// Star history operations
export async function saveStarHistory(repoId: string, stars: number): Promise<void> {
  await db.starHistory.add({
    id: crypto.randomUUID(),
    repoId,
    stars,
    timestamp: new Date().toISOString(),
  });
}

export async function getStarHistory(repoId: string, limit = 100): Promise<StarHistory[]> {
  return await db.starHistory
    .where('repoId')
    .equals(repoId)
    .reverse()
    .limit(limit)
    .toArray();
}

export async function getPreviousStarCount(repoId: string): Promise<number | null> {
  const history = await getStarHistory(repoId, 2);
  if (history.length >= 2) {
    return history[1].stars;
  }
  return null;
}

// Preferences operations
export async function getPreferences(): Promise<UserPreferences | undefined> {
  return await db.userPreferences.get('settings');
}

export async function updatePreferences(prefs: Partial<UserPreferences>): Promise<void> {
  await db.userPreferences.update('settings', prefs);
}

// Following data operations
export async function saveFollowingData(data: FollowingData): Promise<void> {
  await db.followingData.put(data);
}

export async function getFollowingData(): Promise<FollowingData[]> {
  return await db.followingData.toArray();
}
