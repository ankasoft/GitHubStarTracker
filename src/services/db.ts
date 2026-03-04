import Dexie, { type Table } from 'dexie';
import type { Repo, StarHistory, UserPreferences, FollowingData, RepoTag } from '../types';

class GitHubStarDB extends Dexie {
  repos!: Table<Repo, string>;
  starHistory!: Table<StarHistory, string>;
  userPreferences!: Table<UserPreferences, string>;
  followingData!: Table<FollowingData, string>;
  tags!: Table<RepoTag, string>;

  constructor() {
    super('GitHubStarTracker');
    
    this.version(1).stores({
      repos: 'id, name, owner, language, stars, lastChecked',
      starHistory: '++id, repoId, timestamp',
      userPreferences: 'id',
      followingData: 'id, username, lastFetched',
    });

    this.version(2).stores({
      tags: 'id, name, color, repoIds',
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

// Tag operations
export async function getTags(): Promise<RepoTag[]> {
  return await db.tags.toArray();
}

export async function getTag(id: string): Promise<RepoTag | undefined> {
  return await db.tags.get(id);
}

export async function createTag(name: string, color: string, repoIds: string[] = []): Promise<string> {
  const id = crypto.randomUUID();
  await db.tags.add({ id, name, color, repoIds });
  return id;
}

export async function updateTag(id: string, updates: Partial<RepoTag>): Promise<void> {
  await db.tags.update(id, updates);
}

export async function deleteTag(id: string): Promise<void> {
  await db.tags.delete(id);
}

export async function addRepoToTag(tagId: string, repoId: string): Promise<void> {
  const tag = await getTag(tagId);
  if (tag && !tag.repoIds.includes(repoId)) {
    await updateTag(tagId, { repoIds: [...tag.repoIds, repoId] });
  }
}

export async function removeRepoFromTag(tagId: string, repoId: string): Promise<void> {
  const tag = await getTag(tagId);
  if (tag) {
    await updateTag(tagId, { repoIds: tag.repoIds.filter((id) => id !== repoId) });
  }
}

export async function getTagsForRepo(repoId: string): Promise<RepoTag[]> {
  const allTags = await getTags();
  return allTags.filter((tag) => tag.repoIds.includes(repoId));
}

export async function getReposForTag(tagId: string): Promise<string[]> {
  const tag = await getTag(tagId);
  return tag?.repoIds || [];
}
