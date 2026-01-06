import React from 'react';
import type { Anime } from '../../domain/models';
import { formatRelativeTime } from '../../utils/formatting';
import { Icons } from '../ui/Icons';
import { useTranslation } from '../../hooks/useTranslation';
import useLongPress from '../../hooks/useLongPress';

interface Props {
  anime: Anime;

  isSelectMode: boolean;

  isSelected: boolean;

  onSelect: (slug: string) => void;

  onClick: (slug: string) => void;
}

export const AnimeCard: React.FC<Props> = ({
  anime,
  isSelectMode,
  isSelected,
  onSelect,
  onClick,
}) => {
  const { t, language } = useTranslation();

  const displayEpisode = anime.lastWatchedEpisode
    ? anime.lastWatchedEpisode.replace(/^Episode\s+/i, 'Ep. ')
    : t('detail.not_watched', { defaultValue: 'Not Watched' });

  const watchedTime = formatRelativeTime(anime.lastInteractAt, language);

  const { onMouseDown, onTouchStart, onMouseUp, onMouseLeave, onTouchEnd } = useLongPress(
    () => {
      onSelect(anime.slug);
    },
    () => {
      if (isSelectMode) {
        onSelect(anime.slug);
      } else {
        onClick(anime.slug);
      }
    }
  );

  return (
    <div
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onTouchEnd={onTouchEnd}
      className={`group relative cursor-pointer overflow-hidden rounded-xl border bg-card transition ${
        isSelected
          ? 'ring-2 ring-primary border-primary'
          : 'border-border hover:-translate-y-1 hover:shadow-lg'
      }`}
    >
      {}
      <div className="aspect-[2/3] relative bg-cardHover isolate">
        <img
          src={anime.coverUrl}
          alt={anime.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        {}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80" />

        {}
        {!isSelectMode && (
          <div className="absolute bottom-2 left-2 right-2 rounded-lg border border-white/10 bg-white/5 p-2 shadow-sm backdrop-blur-md text-textSecondary">
            <div className="grid grid-cols-2 gap-2 text-[10px] font-medium uppercase tracking-wider opacity-80">
              <span>{t('card.last', { defaultValue: 'Last' })}</span>
              <span className="border-l border-white/10 pl-2">
                {t('card.time', { defaultValue: 'Time' })}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold text-white mt-0.5">
              <span className="truncate" title={anime.lastWatchedEpisode}>
                {displayEpisode}
              </span>
              <span className="border-l border-white/10 pl-2 truncate">{watchedTime}</span>
            </div>
          </div>
        )}

        {}
        {isSelectMode && (
          <div
            className={`absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] transition-all ${
              isSelected ? 'opacity-100' : 'opacity-0 hover:opacity-100'
            }`}
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform ${
                isSelected
                  ? 'bg-primary text-white scale-110'
                  : 'border-2 border-white/50 bg-black/40 text-transparent scale-100'
              }`}
            >
              <Icons.Check size={20} className={isSelected ? 'block' : 'hidden'} />
            </div>
          </div>
        )}
      </div>

      {}
      <div className="p-2.5">
        <h3 className="line-clamp-2 text-[12px] font-semibold leading-tight text-white transition group-hover:text-primary">
          {anime.title}
        </h3>
      </div>
    </div>
  );
};
