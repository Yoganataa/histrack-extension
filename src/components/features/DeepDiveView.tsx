import React, { useState } from 'react';
import type { FriendSnapshot } from '../../domain/models';
import { Icons } from '../ui/Icons';

interface Props {
  snapshot: FriendSnapshot;
  onBack: () => void;
}

export const DeepDiveView: React.FC<Props> = ({ snapshot, onBack }) => {
  const [search, setSearch] = useState('');

  const filteredFriends = snapshot.friends.filter(f => 
    f.displayName.toLowerCase().includes(search.toLowerCase()) || 
    f.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative z-30 flex h-full flex-col bg-bg text-textPrimary animate-slideIn">
      {/* Header */}
      <div className="sticky top-0 z-40 flex items-center gap-2 border-b border-border bg-card/95 px-4 py-3 backdrop-blur shadow-sm">
        <button
          onClick={onBack}
          className="rounded-full p-1.5 text-textSecondary transition hover:bg-white/10 hover:text-white"
        >
          <Icons.Back size={20} />
        </button>
        <div className="flex-1">
          <h2 className="text-sm font-bold">Snapshot View</h2>
          <p className="text-[10px] text-textSecondary">{new Date(snapshot.timestamp).toLocaleString()}</p>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-hidden flex flex-col">
        {/* Search */}
        <div className="relative mb-4">
            <Icons.Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" />
            <input 
                type="text"
                placeholder="Filter names..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-card border border-border rounded-lg py-2 pl-9 pr-4 text-xs focus:border-primary outline-none"
            />
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin bg-card/50 rounded-lg border border-border">
            <div className="sticky top-0 bg-card border-b border-border px-3 py-2 text-[10px] text-textSecondary font-bold uppercase tracking-wider">
                Showing {filteredFriends.length} of {snapshot.friendCount}
            </div>
            <ul>
                {filteredFriends.map(f => (
                    <li key={f.userId} className="flex items-center gap-3 p-3 border-b border-border/50 hover:bg-white/5 transition">
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-white/10 shrink-0">
                            <img src={f.avatarUrl} loading="lazy" className="h-full w-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold text-white truncate">{f.displayName}</div>
                            <div className="text-xs text-textSecondary truncate">@{f.username}</div>
                        </div>
                        {f.isOnline && (
                            <span className="text-[10px] font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
                                Online
                            </span>
                        )}
                    </li>
                ))}
                {filteredFriends.length === 0 && (
                    <li className="p-8 text-center text-xs text-textSecondary">No results found.</li>
                )}
            </ul>
        </div>
      </div>
    </div>
  );
};