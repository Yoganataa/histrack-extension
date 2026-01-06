import type { Anime } from './models';

export const createAnimeEntry = (slug: string, initialData: Partial<Anime> = {}): Anime => ({
  slug,
  title: initialData.title || 'Unknown Title',
  coverUrl: initialData.coverUrl || '',
  status: initialData.status || 'Unknown',
  lastUpdated: Date.now(),
  lastWatchedEpisode: initialData.lastWatchedEpisode || '',
  lastWatchedUrl: initialData.lastWatchedUrl || '',
  lastInteractAt: Date.now(),
  totalEpisodes: initialData.totalEpisodes || 0,
  episodes: initialData.episodes || [],
});
