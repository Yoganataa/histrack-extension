import type { Anime, Episode } from '../domain/models';

export const getNextEpisode = (anime: Anime): Episode | null => {
  if (!anime.episodes || anime.episodes.length === 0) return null;

  const sortedEpisodes = [...anime.episodes].sort((a, b) => a.number - b.number);

  const lastWatchedTitle = (anime.lastWatchedEpisode || '').trim().toLowerCase();

  const lastIndex = sortedEpisodes.findIndex(
    (ep) => ep.title.trim().toLowerCase() === lastWatchedTitle
  );

  if (lastIndex === -1) {
    return sortedEpisodes[0];
  }

  if (lastIndex < sortedEpisodes.length - 1) {
    return sortedEpisodes[lastIndex + 1];
  }

  return null;
};
