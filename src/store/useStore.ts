import { create } from 'zustand';
import type { Anime, WatchLog, ScheduleState, UpdateInfo, Episode } from '../domain/models';
import { STORAGE_KEYS } from '../domain/models';
import { StorageAdapter } from '../infrastructure/storage';

interface AppState {
  library: Record<string, Anime>;

  history: WatchLog[];

  schedule: ScheduleState | null;

  updateInfo: UpdateInfo;

  isLoading: boolean;

  activeEpisodes: Episode[];

  isLoadingEpisodes: boolean;

  isSelectMode: boolean;

  selectedSlugs: Set<string>;

  selectedHistoryKeys: Set<string>;

  initialize: () => Promise<void>;

  fetchEpisodesForAnime: (slug: string) => Promise<void>;

  clearActiveEpisodes: () => void;

  setSelectMode: (active: boolean) => void;

  toggleSelect: (slug: string) => void;

  selectAll: (slugs: string[]) => void;

  deleteSelected: () => Promise<void>;

  toggleSelectHistory: (slug: string) => void;

  selectAllHistory: (slugs: string[]) => void;

  deleteSelectedHistory: () => Promise<void>;

  clearAllData: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  library: {},
  history: [],
  schedule: null,
  updateInfo: { available: false, version: '', url: '', lastChecked: 0 },
  isLoading: true,

  activeEpisodes: [],
  isLoadingEpisodes: false,

  isSelectMode: false,
  selectedSlugs: new Set(),
  selectedHistoryKeys: new Set(),

  initialize: async () => {
    set({ isLoading: true });
    try {
      const [library, history, schedule, updateInfo] = await Promise.all([
        StorageAdapter.getLibrary(),
        StorageAdapter.getHistory(),
        StorageAdapter.getSchedule(),
        StorageAdapter.getUpdateInfo(),
      ]);

      set({
        library: (library as Record<string, Anime>) || {},
        history: (history as WatchLog[]) || [],
        schedule: (schedule as ScheduleState) || null,
        updateInfo: updateInfo,
        isLoading: false,
      });
    } catch (e) {
      console.error('Failed to load data:', e);
      set({ isLoading: false });
    }
  },

  fetchEpisodesForAnime: async (slug: string) => {
    set({ isLoadingEpisodes: true, activeEpisodes: [] });
    try {
      const episodes = await StorageAdapter.getEpisodes(slug);
      set({ activeEpisodes: episodes, isLoadingEpisodes: false });
    } catch (e) {
      console.error(`Failed to load episodes for ${slug}:`, e);
      set({ activeEpisodes: [], isLoadingEpisodes: false });
    }
  },

  clearActiveEpisodes: () => {
    set({ activeEpisodes: [] });
  },

  setSelectMode: (active: boolean) => {
    set({
      isSelectMode: active,
      selectedSlugs: new Set(),
      selectedHistoryKeys: new Set(),
    });
  },

  toggleSelect: (slug: string) => {
    const prev = get().selectedSlugs;
    const next = new Set(prev);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    set({ selectedSlugs: next });
  },

  toggleSelectHistory: (episodeSlug: string) => {
    const prev = get().selectedHistoryKeys || new Set();
    const next = new Set(prev);
    if (next.has(episodeSlug)) next.delete(episodeSlug);
    else next.add(episodeSlug);
    set({ selectedHistoryKeys: next });
  },

  selectAll: (slugs: string[]) => {
    const currentColl = get().selectedSlugs;
    if (currentColl.size > 0 || slugs.length === Object.keys(get().library).length) {
      const currentSize = currentColl.size;
      if (currentSize === slugs.length && slugs.length > 0) {
        set({ selectedSlugs: new Set() });
      } else {
        set({ selectedSlugs: new Set(slugs) });
      }
    } else {
      set({ selectedSlugs: new Set(slugs) });
    }
  },

  selectAllHistory: (ids: string[]) => {
    const current = get().selectedHistoryKeys;
    if (current.size === ids.length && ids.length > 0) {
      set({ selectedHistoryKeys: new Set() });
    } else {
      set({ selectedHistoryKeys: new Set(ids) });
    }
  },

  deleteSelected: async () => {
    const slugs = Array.from(get().selectedSlugs);
    if (slugs.length > 0) {
      if (confirm(`Delete ${slugs.length} selected anime?`)) {
        await StorageAdapter.removeAnime(slugs);
        set({ selectedSlugs: new Set(), isSelectMode: false });
      }
    }
  },

  deleteSelectedHistory: async () => {
    const keys = Array.from(get().selectedHistoryKeys);
    if (keys.length > 0) {
      if (confirm(`Delete ${keys.length} selected history items?`)) {
        await StorageAdapter.removeHistory(keys);
        set({ selectedHistoryKeys: new Set(), isSelectMode: false });
      }
    }
  },

  clearAllData: async () => {
    if (confirm('WARNING: All data will be deleted. Continue?')) {
      await StorageAdapter.clearAll();
      set({
        library: {},
        history: [],
        schedule: null,
        activeEpisodes: [],
        updateInfo: { available: false, version: '', url: '', lastChecked: 0 },
      });
    }
  },
}));

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local') {
    const updates: Partial<AppState> = {};

    if (changes[STORAGE_KEYS.COLLECTION]) {
      updates.library = (changes[STORAGE_KEYS.COLLECTION].newValue as Record<string, Anime>) || {};
    }
    if (changes[STORAGE_KEYS.HISTORY]) {
      updates.history = (changes[STORAGE_KEYS.HISTORY].newValue as WatchLog[]) || [];
    }
    if (changes[STORAGE_KEYS.SCHEDULE]) {
      updates.schedule = (changes[STORAGE_KEYS.SCHEDULE].newValue as ScheduleState) || null;
    }
    if (changes[STORAGE_KEYS.UPDATE_INFO]) {
      updates.updateInfo = changes[STORAGE_KEYS.UPDATE_INFO].newValue as UpdateInfo;
    }

    if (Object.keys(updates).length > 0) {
      useStore.setState(updates);
    }
  }
});
