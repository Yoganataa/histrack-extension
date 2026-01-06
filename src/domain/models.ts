export type DayName =
  | 'Senin'
  | 'Selasa'
  | 'Rabu'
  | 'Kamis'
  | 'Jumat'
  | 'Sabtu'
  | 'Minggu'
  | 'Random';

export interface Episode {
  slug: string;

  title: string;

  url: string;

  number: number;
}

export interface WatchLog {
  animeSlug: string;

  animeTitle: string;

  animeCover: string;

  episodeSlug: string;

  episodeTitle: string;

  url: string;

  lastWatchedAt: number;
}

export interface Anime {
  slug: string;

  title: string;

  coverUrl: string;

  status: 'Ongoing' | 'Completed' | 'Unknown';

  lastUpdated: number;

  lastWatchedEpisode: string;

  lastWatchedUrl: string;

  lastInteractAt: number;

  totalEpisodes: number;

  episodes?: Episode[];
}

export interface ScheduleAnime {
  title: string;

  slug: string;

  url: string;
}

export interface ScheduleState {
  lastSyncedAt: number;

  days: Record<DayName, ScheduleAnime[]>;
}

export interface UpdateInfo {
  available: boolean;

  version: string;

  url: string;

  lastChecked: number;
}

export const STORAGE_KEYS = {
  COLLECTION: 'histrack_library',
  HISTORY: 'histrack_logs',
  SCHEDULE: 'histrack_schedule',
  UPDATE_INFO: 'histrack_update',
} as const;
