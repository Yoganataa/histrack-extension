import React, { useMemo } from 'react';
import type { Anime } from '../../domain/models';
import { useStore } from '../../store/useStore';
import { getNextEpisode } from '../../utils/animeLogic';
import { formatRelativeTime } from '../../utils/formatting';
import { Icons } from '../ui/Icons';
import { useTranslation } from '../../hooks/useTranslation';

interface Props {
  anime: Anime;

  onClose: () => void;

  openUrl: (url: string) => void;
}

export const DetailView: React.FC<Props> = ({ anime, onClose, openUrl }) => {
  const { t } = useTranslation();

  const { activeEpisodes, isLoadingEpisodes } = useStore();

  const fullAnimeData: Anime = useMemo(
    () => ({
      ...anime,
      episodes: activeEpisodes,
    }),
    [anime, activeEpisodes]
  );

  const nextEpisode = useMemo(() => getNextEpisode(fullAnimeData), [fullAnimeData]);

  let ctaText = 'Buka Halaman Anime';
  let ctaUrl = `https://otakudesu.best/anime/${anime.slug}`;
  let isResume = false;

  if (nextEpisode) {
    ctaText = `Episode ${nextEpisode.number}`;
    ctaUrl = nextEpisode.url;
    isResume = true;
  } else if (activeEpisodes.length > 0) {
    const sorted = [...activeEpisodes].sort((a, b) => a.number - b.number);
    if (sorted.length > 0) {
      ctaText = 'Mulai dari Awal';
      ctaUrl = sorted[0].url;
    }
  } else if (anime.lastWatchedUrl) {
    ctaText = 'Lanjut Menonton';
    ctaUrl = anime.lastWatchedUrl;
  }

  return (
    <div className="relative z-20 flex h-screen flex-col bg-bg text-textPrimary animate-slideIn">
      <div className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-card/95 px-4 py-3 backdrop-blur shadow-sm">
        <button
          onClick={onClose}
          className="rounded-full p-1.5 text-textSecondary transition hover:bg-white/10 hover:text-white"
        >
          <Icons.Back size={20} />
        </button>
        <h2 className="flex-1 truncate text-sm font-bold">{anime.title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {}
        <div className="mb-6 flex gap-4">
          <div className="h-[140px] w-[100px] shrink-0 overflow-hidden rounded-lg border border-border shadow-md bg-cardHover">
            <img src={anime.coverUrl} alt="Cover" className="h-full w-full object-cover" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
            <div>
              <h1 className="mb-1 line-clamp-3 text-base font-bold leading-snug">{anime.title}</h1>
              <div className="flex items-center gap-2 text-xs text-textSecondary mb-2">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    anime.status === 'Ongoing'
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'bg-green-500/20 text-green-400'
                  }`}
                >
                  {anime.status}
                </span>
                <span>•</span>
                <span>{formatRelativeTime(anime.lastUpdated)}</span>
              </div>
            </div>

            <button
              onClick={() => openUrl(ctaUrl)}
              className={`mt-2 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-white shadow-lg transition active:scale-95 ${
                isResume
                  ? 'bg-primary hover:bg-primary/90 shadow-primary/20'
                  : 'bg-cardHover border border-border hover:bg-white/10'
              }`}
            >
              <Icons.Play size={16} fill="currentColor" />
              <span className="truncate">{ctaText}</span>
            </button>
          </div>
        </div>

        {}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-textSecondary">
              <Icons.Episodes size={14} /> {t('detail.episodes')}
            </h3>
            <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-textSecondary font-mono">
              {activeEpisodes.length} Eps
            </span>
          </div>

          {isLoadingEpisodes ? (
            <div className="flex flex-col gap-2 animate-pulse">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 w-full rounded-lg bg-white/5 border border-border"
                ></div>
              ))}
            </div>
          ) : activeEpisodes.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-textSecondary">
              <p>{t('empty.no_results', { query: '' }).replace('""', '')}</p>
              <button
                onClick={() => openUrl(`https://otakudesu.best/anime/${anime.slug}`)}
                className="mt-2 text-primary hover:underline"
              >
                {t('detail.open_in_new_tab')}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {activeEpisodes.map((ep) => {
                const isLastWatched = ep.title === anime.lastWatchedEpisode;

                return (
                  <div
                    key={ep.slug}
                    onClick={() => openUrl(ep.url)}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border p-3 transition ${
                      isLastWatched
                        ? 'border-primary/40 bg-primary/10'
                        : 'border-border bg-card hover:bg-cardHover hover:translate-x-1'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p
                        className={`truncate text-sm ${isLastWatched ? 'font-medium text-primary' : 'text-textPrimary'}`}
                      >
                        Episode {ep.number}
                      </p>
                      {isLastWatched && (
                        <p className="mt-0.5 text-[10px] text-primary/70 font-medium">
                          {t('detail.last_watched')}
                        </p>
                      )}
                    </div>
                    {isLastWatched && <Icons.Check size={16} className="text-primary shrink-0" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
