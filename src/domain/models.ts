/**
 * Represents a single Roblox User.
 * Used for both the target being tracked and the friends in the list.
 */
export interface RobloxUser {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  profileUrl: string;
  isOnline: boolean;
  statusText?: string; // e.g. "Offline", "In Game"
}

/**
 * Represents a snapshot of a user's friend list at a specific point in time.
 */
export interface FriendSnapshot {
  id: string; // Unique ID (usually timestamp string)
  timestamp: number;
  friendCount: number;
  friends: RobloxUser[]; // Full list of friends at this moment
}

/**
 * Represents a User that the extension is tracking.
 * Contains the profile info and the history of friend snapshots.
 */
export interface TrackedProfile {
  user: RobloxUser;
  lastScraped: number;
  snapshots: FriendSnapshot[];
}

/**
 * Represents the calculated difference between two snapshots.
 */
export interface SnapshotDiff {
  added: RobloxUser[];
  removed: RobloxUser[];
  unchangedCount: number;
}

export const STORAGE_KEYS = {
  // Main storage for all tracked profiles
  // Structure: { [userId]: TrackedProfile }
  PROFILES: 'stalblox_profiles',
  
  // Settings
  SETTINGS: 'stalblox_settings',
} as const;