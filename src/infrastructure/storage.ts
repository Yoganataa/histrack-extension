import type { Anime, WatchLog, ScheduleState, UpdateInfo, Episode } from '../domain/models';
import { STORAGE_KEYS } from '../domain/models';

export const StorageAdapter = {
  getLibrary: async (): Promise<Record<string, Anime>> => {
    const result = await chrome.storage.local.get(STORAGE_KEYS.COLLECTION);
    return (result[STORAGE_KEYS.COLLECTION] as Record<string, Anime>) || {};
  },

  getEpisodes: async (slug: string): Promise<Episode[]> => {
    const key = `episodes_${slug}`;
    const result = await chrome.storage.local.get(key);
    return (result[key] as Episode[]) || [];
  },

  getHistory: async (): Promise<WatchLog[]> => {
    const result = await chrome.storage.local.get(STORAGE_KEYS.HISTORY);
    return (result[STORAGE_KEYS.HISTORY] as WatchLog[]) || [];
  },

  getSchedule: async (): Promise<ScheduleState | null> => {
    const result = await chrome.storage.local.get(STORAGE_KEYS.SCHEDULE);
    return (result[STORAGE_KEYS.SCHEDULE] as ScheduleState) || null;
  },

  getUpdateInfo: async (): Promise<UpdateInfo> => {
    const result = await chrome.storage.local.get(STORAGE_KEYS.UPDATE_INFO);
    return (
      (result[STORAGE_KEYS.UPDATE_INFO] as UpdateInfo) || {
        available: false,
        version: '',
        url: '',
        lastChecked: 0,
      }
    );
  },

  upsertAnime: async (slug: string, partialData: Partial<Anime>): Promise<void> => {
    const library = await StorageAdapter.getLibrary();
    const existing = library[slug];

    const metadataToSave: Anime = existing
      ? {
          ...existing,
          ...partialData,
          lastInteractAt: Date.now(),

          episodes: undefined,
        }
      : {
          slug,
          title: partialData.title || 'Unknown Title',
          coverUrl: partialData.coverUrl || '',
          status: partialData.status || 'Unknown',
          lastUpdated: Date.now(),
          lastWatchedEpisode: partialData.lastWatchedEpisode || '',
          lastWatchedUrl: partialData.lastWatchedUrl || '',
          lastInteractAt: Date.now(),
          totalEpisodes: partialData.totalEpisodes || 0,
          episodes: undefined,
        };

    delete metadataToSave.episodes;

    library[slug] = metadataToSave;
    await chrome.storage.local.set({ [STORAGE_KEYS.COLLECTION]: library });

    if (partialData.episodes && partialData.episodes.length > 0) {
      const episodeKey = `episodes_${slug}`;
      await chrome.storage.local.set({ [episodeKey]: partialData.episodes });
    }
  },

  logHistory: async (log: WatchLog): Promise<void> => {
    const history = await StorageAdapter.getHistory();
    const filteredHistory = history.filter((h) => h.episodeSlug !== log.episodeSlug);
    filteredHistory.unshift(log);

    if (filteredHistory.length > 300) {
      filteredHistory.length = 300;
    }

    await chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: filteredHistory });
  },

  saveSchedule: async (schedule: ScheduleState): Promise<void> => {
    await chrome.storage.local.set({ [STORAGE_KEYS.SCHEDULE]: schedule });
  },

  saveUpdateInfo: async (info: UpdateInfo): Promise<void> => {
    await chrome.storage.local.set({ [STORAGE_KEYS.UPDATE_INFO]: info });
  },

  removeAnime: async (slugs: string[]): Promise<void> => {
    const library = await StorageAdapter.getLibrary();

    const keysToRemove: string[] = [];

    slugs.forEach((s) => {
      delete library[s];
      keysToRemove.push(`episodes_${s}`);
    });

    await chrome.storage.local.set({ [STORAGE_KEYS.COLLECTION]: library });

    await chrome.storage.local.remove(keysToRemove);
  },

  removeHistory: async (episodeSlugs: string[]) => {
    const history = await StorageAdapter.getHistory();
    const library = await StorageAdapter.getLibrary();
    const slugsToRemove = new Set(episodeSlugs);

    const newHistory = history.filter((h) => !slugsToRemove.has(h.episodeSlug));

    const affectedAnimeSlugs = new Set<string>();
    history.forEach((h) => {
      if (slugsToRemove.has(h.episodeSlug)) {
        affectedAnimeSlugs.add(h.animeSlug);
      }
    });

    affectedAnimeSlugs.forEach((animeSlug) => {
      const anime = library[animeSlug];
      if (!anime) return;

      const latestLog = newHistory.find((h) => h.animeSlug === animeSlug);

      if (latestLog) {
        anime.lastWatchedEpisode = latestLog.episodeTitle;
        anime.lastWatchedUrl = latestLog.url;
        anime.lastInteractAt = latestLog.lastWatchedAt;
      } else {
        anime.lastWatchedEpisode = '';
        anime.lastWatchedUrl = '';
      }
    });

    await Promise.all([
      chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: newHistory }),
      chrome.storage.local.set({ [STORAGE_KEYS.COLLECTION]: library }),
    ]);
  },

  clearAll: async (): Promise<void> => {
    await chrome.storage.local.clear();
  },
};
