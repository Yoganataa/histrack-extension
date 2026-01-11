import React from 'react';
import type { TrackedProfile } from '../../domain/models';
import { formatRelativeTime } from '../../utils/formatting';
import { Icons } from '../ui/Icons';
import useLongPress from '../../hooks/useLongPress';

interface Props {
  profile: TrackedProfile;
  isSelectMode: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onClick: (id: string) => void;
}

export const UserCard: React.FC<Props> = ({
  profile,
  isSelectMode,
  isSelected,
  onSelect,
  onClick,
}) => {
  const { user, lastScraped, snapshots } = profile;
  const lastSnapshot = snapshots[0];
  const friendCount = lastSnapshot ? lastSnapshot.friendCount : 0;

  // Handle long press for bulk selection
  const { onMouseDown, onTouchStart, onMouseUp, onMouseLeave, onTouchEnd } = useLongPress(
    () => onSelect(user.userId),
    () => {
      if (isSelectMode) {
        onSelect(user.userId);
      } else {
        onClick(user.userId);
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
      className={`group relative cursor-pointer overflow-hidden rounded-xl border bg-card transition-all duration-200 ${
        isSelected
          ? 'ring-2 ring-primary border-primary'
          : 'border-border hover:-translate-y-1 hover:shadow-lg'
      }`}
    >
      {/* Avatar Background Area */}
      <div className="aspect-square relative bg-cardHover isolate overflow-hidden">
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.displayName}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-white/5">
            <Icons.Collection size={32} className="text-textSecondary opacity-50" />
          </div>
        )}

        {/* Gradient Overlay for Text Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent opacity-90" />

        {/* Selection Overlay */}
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

      {/* Card Content (Frosted Glass Style) */}
      <div className="absolute bottom-0 left-0 right-0 p-3 flex flex-col gap-1">
        <h3 className="line-clamp-1 text-sm font-bold text-white group-hover:text-primary transition-colors">
          {user.displayName}
        </h3>
        <p className="text-[10px] text-textSecondary font-mono truncate">@{user.username}</p>
        
        <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
          <div className="flex flex-col">
            <span className="text-[10px] text-textSecondary uppercase tracking-wider">Friends</span>
            <span className="text-xs font-bold text-white">{friendCount.toLocaleString()}</span>
          </div>
          <div className="flex flex-col items-end">
             <span className="text-[10px] text-textSecondary uppercase tracking-wider">Last Sync</span>
             <span className="text-[10px] text-primary/80 font-medium">
               {lastScraped ? formatRelativeTime(lastScraped) : 'Never'}
             </span>
          </div>
        </div>
      </div>
    </div>
  );
};