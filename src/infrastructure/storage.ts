import type { TrackedProfile, FriendSnapshot, RobloxUser } from '../domain/models';
import { STORAGE_KEYS } from '../domain/models';

export const StorageAdapter = {
  /**
   * Retrieves all tracked profiles from local storage.
   */
  getProfiles: async (): Promise<Record<string, TrackedProfile>> => {
    const result = await chrome.storage.local.get(STORAGE_KEYS.PROFILES);
    return (result[STORAGE_KEYS.PROFILES] as Record<string, TrackedProfile>) || {};
  },

  /**
   * Retrieves a single profile by User ID.
   */
  getProfile: async (userId: string): Promise<TrackedProfile | null> => {
    const profiles = await StorageAdapter.getProfiles();
    return profiles[userId] || null;
  },

  /**
   * Saves or Updates a tracked profile metadata (User info).
   * Does not overwrite snapshots unless explicitly handled.
   */
  upsertProfileMetadata: async (user: RobloxUser): Promise<void> => {
    const profiles = await StorageAdapter.getProfiles();
    const existing = profiles[user.userId];

    if (existing) {
      // Update metadata only, keep snapshots
      profiles[user.userId] = {
        ...existing,
        user: { ...existing.user, ...user }, // Merge new user data
      };
    } else {
      // Create new profile entry
      profiles[user.userId] = {
        user,
        lastScraped: 0,
        snapshots: []
      };
    }

    await chrome.storage.local.set({ [STORAGE_KEYS.PROFILES]: profiles });
  },

  /**
   * Adds a new Friend Snapshot to a specific user's history.
   * Also updates the 'lastScraped' timestamp.
   */
  addSnapshot: async (userId: string, friends: RobloxUser[]): Promise<void> => {
    const profiles = await StorageAdapter.getProfiles();
    const profile = profiles[userId];

    if (!profile) {
      console.warn(`[Storage] Cannot add snapshot. Profile ${userId} not found.`);
      return;
    }

    const timestamp = Date.now();
    
    // Create new snapshot
    const newSnapshot: FriendSnapshot = {
      id: timestamp.toString(),
      timestamp,
      friendCount: friends.length,
      friends: friends.map(f => ({
        // We persist minimal data for friends in snapshots to save space
        // We keep IDs and names mostly. Status is transient but kept for point-in-time reference.
        userId: f.userId,
        username: f.username,
        displayName: f.displayName,
        avatarUrl: f.avatarUrl,
        profileUrl: f.profileUrl,
        isOnline: f.isOnline,
        statusText: f.statusText
      }))
    };

    // Add to history (at the beginning)
    profile.snapshots.unshift(newSnapshot);
    profile.lastScraped = timestamp;

    // Limit history size (e.g., keep last 50 snapshots to prevent storage quotas issues)
    if (profile.snapshots.length > 50) {
      profile.snapshots = profile.snapshots.slice(0, 50);
    }

    await chrome.storage.local.set({ [STORAGE_KEYS.PROFILES]: profiles });
  },

  /**
   * Removes a profile and all its history from tracking.
   */
  removeProfile: async (userId: string): Promise<void> => {
    const profiles = await StorageAdapter.getProfiles();
    delete profiles[userId];
    await chrome.storage.local.set({ [STORAGE_KEYS.PROFILES]: profiles });
  },

  /**
   * Exports all data as a JSON string (for Backup functionality).
   */
  exportData: async (): Promise<string> => {
    const profiles = await StorageAdapter.getProfiles();
    return JSON.stringify(profiles, null, 2);
  },

  /**
   * Imports data from a JSON string.
   * Merges with existing data by default or overwrites based on strategy.
   */
  importData: async (jsonString: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonString);
      // Basic validation: check if it looks like a record of profiles
      if (typeof parsed !== 'object') return false;
      
      // We overwrite for simplicity in this version, but you could merge
      await chrome.storage.local.set({ [STORAGE_KEYS.PROFILES]: parsed });
      return true;
    } catch (e) {
      console.error('[Storage] Import failed:', e);
      return false;
    }
  },

  /**
   * Clears all extension data.
   */
  clearAll: async (): Promise<void> => {
    await chrome.storage.local.clear();
  },
};