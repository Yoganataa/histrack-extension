import React from 'react';
import type { WatchLog } from '../../domain/models';
import { formatRelativeTime } from '../../utils/formatting';
import { useTranslation } from '../../hooks/useTranslation';
import useLongPress from '../../hooks/useLongPress';
import { Icons } from '../ui/Icons';

interface Props {
  log: WatchLog;

  openUrl: (url: string) => void;

  isSelectMode: boolean;

  isSelected: boolean;

  onSelect: () => void;
}

export const HistoryItem: React.FC<Props> = ({
  log,
  openUrl,
  isSelectMode,
  isSelected,
  onSelect,
}) => {
  const { language } = useTranslation();

  const handleInteraction = () => {
    if (isSelectMode) {
      onSelect();
    } else {
      openUrl(log.url);
    }
  };

  const { onMouseDown, onTouchStart, onMouseUp, onMouseLeave, onTouchEnd } = useLongPress(
    () => {
      if (!isSelectMode) {
        onSelect();
      }
    },
    handleInteraction,
    { delay: 500 }
  );

  return (
    <div
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onTouchEnd={onTouchEnd}
      className={`group flex cursor-pointer gap-3 rounded-lg border p-2 transition ${
        isSelected
          ? 'bg-primary/10 border-primary'
          : 'bg-card border-border hover:bg-cardHover hover:shadow-md hover:border-border/80'
      }`}
    >
      {}
      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-md bg-white/5 relative">
        {log.animeCover ? (
          <img
            src={log.animeCover}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
            alt={log.animeTitle}
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-border flex items-center justify-center text-[8px] text-textSecondary">
            No Img
          </div>
        )}

        {}
        {isSelected && (
          <div className="absolute inset-0 bg-primary/40 flex items-center justify-center backdrop-blur-[1px]">
            <Icons.Check size={16} className="text-white drop-shadow-md" />
          </div>
        )}
      </div>

      {}
      <div className="min-w-0 flex-1 flex flex-col justify-center gap-0.5">
        <p
          className={`truncate text-xs font-bold transition ${isSelected ? 'text-primary' : 'text-textPrimary group-hover:text-primary'}`}
        >
          {log.animeTitle}
        </p>
        <p className="text-xs text-textSecondary truncate">{log.episodeTitle}</p>
        <p className="mt-0.5 text-[10px] text-textSecondary opacity-60 font-medium">
          {formatRelativeTime(log.lastWatchedAt, language)}
        </p>
      </div>
    </div>
  );
};
