// src/store/useStore.ts
import { create } from 'zustand';
import type { TrackedProfile } from '../domain/models';
import { STORAGE_KEYS } from '../domain/models';
import { StorageAdapter } from '../infrastructure/storage';

interface AppState {
  // --- Data State ---
  profiles: Record<string, TrackedProfile>;
  isLoading: boolean;

  // --- UI State ---
  isSelectMode: boolean;
  selectedUserIds: Set<string>;
  
  // Navigation State (active profile being viewed)
  viewingProfileId: string | null;

  // --- Actions ---
  
  /** Initializes the store by loading data from Chrome Storage */
  initialize: () => Promise<void>;

  /** Reloads profiles from storage (useful for manual refresh) */
  refreshData: () => Promise<void>;

  // --- Selection Actions ---
  setSelectMode: (active: boolean) => void;
  toggleSelect: (userId: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  
  // --- Data Operations ---
  /** Deletes all profiles currently selected in the UI */
  deleteSelectedProfiles: () => Promise<void>;
  
  /** Deletes all data in the extension (Factory Reset) */
  clearAllData: () => Promise<void>;

  // --- Navigation Actions ---
  openDetailView: (userId: string) => void;
  closeDetailView: () => void;

  // --- Backup/Restore ---
  exportBackup: () => Promise<string>;
  importBackup: (jsonString: string) => Promise<boolean>;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial State
  profiles: {},
  isLoading: true,
  isSelectMode: false,
  selectedUserIds: new Set(),
  viewingProfileId: null,

  // --- Implementations ---

  initialize: async () => {
    set({ isLoading: true });
    try {
      // Fixed: Promise.all now only returns profiles, so we destructure correctly
      const [profiles] = await Promise.all([
        StorageAdapter.getProfiles(),
      ]);

      set({
        profiles: profiles,
        isLoading: false,
      });
    } catch (e) {
      console.error('[Store] Failed to load initial data:', e);
      set({ isLoading: false });
    }
  },

  refreshData: async () => {
    try {
      const profiles = await StorageAdapter.getProfiles();
      set({ profiles });
    } catch (e) {
      console.error('[Store] Failed to refresh data:', e);
    }
  },

  // --- Selection Logic ---

  setSelectMode: (active: boolean) => {
    set({
      isSelectMode: active,
      selectedUserIds: new Set(), // Clear selection when switching modes
    });
  },

  toggleSelect: (userId: string) => {
    const prev = get().selectedUserIds;
    const next = new Set(prev);
    if (next.has(userId)) {
      next.delete(userId);
    } else {
      next.add(userId);
    }
    set({ selectedUserIds: next });
  },

  selectAll: () => {
    const allIds = Object.keys(get().profiles);
    set({ selectedUserIds: new Set(allIds) });
  },

  deselectAll: () => {
    set({ selectedUserIds: new Set() });
  },

  deleteSelectedProfiles: async () => {
    const ids = Array.from(get().selectedUserIds);
    if (ids.length === 0) return;

    if (confirm(`Are you sure you want to stop tracking ${ids.length} users? This will delete their history.`)) {
      for (const id of ids) {
        await StorageAdapter.removeProfile(id);
      }
      
      const currentProfiles = { ...get().profiles };
      ids.forEach(id => delete currentProfiles[id]);
      
      set({ 
        profiles: currentProfiles,
        selectedUserIds: new Set(),
        isSelectMode: false 
      });
    }
  },

  clearAllData: async () => {
    if (confirm('WARNING: This will delete ALL tracked profiles and history. This action cannot be undone.')) {
      await StorageAdapter.clearAll();
      set({
        profiles: {},
        selectedUserIds: new Set(),
        isSelectMode: false,
        viewingProfileId: null
      });
    }
  },

  // --- Navigation Logic ---

  openDetailView: (userId: string) => {
    set({ viewingProfileId: userId });
  },

  closeDetailView: () => {
    set({ viewingProfileId: null });
  },

  // --- Backup Logic ---

  exportBackup: async () => {
    return await StorageAdapter.exportData();
  },

  importBackup: async (jsonString: string) => {
    const success = await StorageAdapter.importData(jsonString);
    if (success) {
      await get().refreshData();
    }
    return success;
  }
}));

// --- Reactivity: Listen for changes in Chrome Storage ---
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local') {
    if (changes[STORAGE_KEYS.PROFILES]) {
      const newProfiles = changes[STORAGE_KEYS.PROFILES].newValue as Record<string, TrackedProfile>;
      useStore.setState({ profiles: newProfiles || {} });
    }
  }
});