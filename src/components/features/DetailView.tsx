import React, { useState, useMemo } from 'react';
import type { TrackedProfile, FriendSnapshot } from '../../domain/models';
import { formatRelativeTime } from '../../utils/formatting';
import { Icons } from '../ui/Icons';
import { useTranslation } from '../../hooks/useTranslation';

interface Props {
  profile: TrackedProfile;
  onClose: () => void;
  onViewDeepDive: (snapshot: FriendSnapshot) => void;
  onScrape: (callback: () => void) => void; // Update signature untuk callback
  onOpenFriendsPage: () => void;
  isScrapeEnabled: boolean;
}

export const DetailView: React.FC<Props> = ({ 
    profile, 
    onClose, 
    onViewDeepDive, 
    onScrape, 
    onOpenFriendsPage,
    isScrapeEnabled 
}) => {
  const { user, snapshots } = profile;
  const { t } = useTranslation();
  
  // State lokal untuk loading UI
  const [isProcessing, setIsProcessing] = useState(false);

  // ... (Logic state snapshot & comparison tetap sama) ...
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>(
    snapshots[0]?.id || ''
  );
  const selectedIndex = snapshots.findIndex(s => s.id === selectedSnapshotId);
  const currentSnapshot = snapshots[selectedIndex];
  const previousSnapshot = snapshots[selectedIndex + 1]; 

  const comparisonData = useMemo(() => {
    if (!currentSnapshot) return null;
    const currentIds = new Set(currentSnapshot.friends.map(f => f.userId));
    const previousIds = new Set(previousSnapshot?.friends.map(f => f.userId) || []);
    const added = currentSnapshot.friends.filter(f => !previousIds.has(f.userId));
    const removed = previousSnapshot?.friends.filter(f => !currentIds.has(f.userId)) || [];
    const delta = currentSnapshot.friendCount - (previousSnapshot?.friendCount || 0);
    return { added, removed, delta };
  }, [currentSnapshot, previousSnapshot]);

  const [activeTab, setActiveTab] = useState<'added' | 'removed'>('added');

  const handleScrapeClick = () => {
      setIsProcessing(true);
      // Panggil onScrape dan berikan callback ketika selesai
      onScrape(() => {
          setIsProcessing(false);
      });
  };

  return (
    <div className="relative z-20 flex h-full flex-col bg-bg text-textPrimary animate-slideIn">
      {/* Header sama... */}
      <div className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-card/95 px-4 py-3 backdrop-blur shadow-sm">
        <button onClick={onClose} className="rounded-full p-1.5 text-textSecondary transition hover:bg-white/10 hover:text-white">
          <Icons.Back size={20} />
        </button>
        <div className="flex-1 overflow-hidden">
          <h2 className="truncate text-sm font-bold">{user.displayName}</h2>
          <p className="text-[10px] text-textSecondary truncate">@{user.username}</p>
        </div>
        <div className="text-[10px] text-textSecondary font-mono">ID: {user.userId}</div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        
        {/* --- ACTION BAR UPDATED --- */}
        <div className="mb-4 flex flex-col gap-2">
            <button 
                onClick={handleScrapeClick}
                disabled={!isScrapeEnabled || isProcessing}
                className={`w-full flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl transition-all ${
                    isScrapeEnabled && !isProcessing
                    ? 'bg-primary text-white shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 cursor-pointer' 
                    : 'bg-card border border-border text-textSecondary opacity-50 cursor-not-allowed'
                }`}
            >
                {isProcessing ? (
                    <>
                        <Icons.Refresh size={16} className="animate-spin" /> 
                        Processing...
                    </>
                ) : (
                    <>
                        <Icons.Scrape size={16} fill="currentColor" /> 
                        {t('detail.fetch_snapshot')}
                    </>
                )}
            </button>

            {!isScrapeEnabled && !isProcessing && (
                <div className="flex items-center justify-between px-2 text-[10px] text-textSecondary bg-white/5 p-2 rounded-lg border border-border/50">
                    <span>Must be on Friends Page to fetch.</span>
                    <button 
                        onClick={onOpenFriendsPage}
                        className="text-primary font-bold hover:underline flex items-center gap-1"
                    >
                        Go There <Icons.Back size={10} className="rotate-180" />
                    </button>
                </div>
            )}
        </div>
        {/* ... Sisa komponen (Stats, Comparison, History) tetap sama ... */}
        
        <div className="mb-6 flex gap-4 frosted-panel">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-card bg-cardHover">
            <img src={user.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-col justify-center">
             <div className="text-xs text-textSecondary">{t('detail.total_connections')}</div>
             <div className="text-2xl font-bold text-white">
                {currentSnapshot?.friendCount.toLocaleString() || 0}
             </div>
             <div className="text-[10px] text-primary">
                {t('detail.last_scrape')}: {profile.lastScraped ? formatRelativeTime(profile.lastScraped) : t('detail.never')}
             </div>
          </div>
        </div>

        {snapshots.length === 0 ? (
           <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-border rounded-xl bg-white/5">
              <Icons.History size={40} className="text-textSecondary mb-4 opacity-50" />
              <p className="text-sm font-bold">{t('detail.no_history')}</p>
              <p className="text-xs text-textSecondary text-center max-w-[200px] mt-2">
                {t('detail.no_history_desc')}
              </p>
           </div>
        ) : (
          <>
            {comparisonData && (
                <div className="frosted-panel mb-6 border border-primary/20 bg-primary/5">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-textSecondary">{t('detail.snapshot_compare')}</h3>
                        <select 
                            value={selectedSnapshotId}
                            onChange={(e) => setSelectedSnapshotId(e.target.value)}
                            className="bg-black/30 border border-border text-[10px] rounded px-2 py-1 outline-none focus:border-primary"
                        >
                            {snapshots.map(s => (
                                <option key={s.id} value={s.id}>
                                    {new Date(s.timestamp).toLocaleString()}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col items-center justify-center py-2">
                        <div className={`text-4xl font-extrabold flex items-center gap-2 ${
                            comparisonData.delta > 0 ? 'text-success' : 
                            comparisonData.delta < 0 ? 'text-danger' : 'text-textSecondary'
                        }`}>
                            <span>{comparisonData.delta > 0 ? '+' : ''}{comparisonData.delta}</span>
                            {comparisonData.delta !== 0 && (
                                <span className="text-2xl">
                                    {comparisonData.delta > 0 ? <Icons.Up /> : <Icons.Down />}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-textSecondary mt-1">
                            {t('detail.connections_changed')}
                        </span>
                    </div>

                    <div className="mt-4 border-t border-border/50">
                        <div className="flex">
                            <button 
                                onClick={() => setActiveTab('added')}
                                className={`flex-1 py-2 text-xs font-bold transition-colors ${
                                    activeTab === 'added' 
                                    ? 'text-success bg-success/10 border-b-2 border-success' 
                                    : 'text-textSecondary hover:bg-white/5'
                                }`}
                            >
                                {t('detail.added')} ({comparisonData.added.length})
                            </button>
                            <button 
                                onClick={() => setActiveTab('removed')}
                                className={`flex-1 py-2 text-xs font-bold transition-colors ${
                                    activeTab === 'removed' 
                                    ? 'text-danger bg-danger/10 border-b-2 border-danger' 
                                    : 'text-textSecondary hover:bg-white/5'
                                }`}
                            >
                                {t('detail.removed')} ({comparisonData.removed.length})
                            </button>
                        </div>

                        <div className="max-h-[150px] overflow-y-auto bg-black/20 p-2">
                            {(activeTab === 'added' ? comparisonData.added : comparisonData.removed).length === 0 ? (
                                <div className="text-center py-4 text-[10px] text-textSecondary italic">
                                    -
                                </div>
                            ) : (
                                <ul className="flex flex-col gap-1">
                                    {(activeTab === 'added' ? comparisonData.added : comparisonData.removed).map(f => (
                                        <li key={f.userId} className="flex items-center gap-2 p-1.5 rounded hover:bg-white/5 transition">
                                            <div className="h-6 w-6 rounded-full overflow-hidden bg-white/10">
                                                <img src={f.avatarUrl} className="h-full w-full object-cover" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-xs font-medium truncate">{f.displayName}</div>
                                                <div className="text-[10px] text-textSecondary truncate">@{f.username}</div>
                                            </div>
                                            <a href={f.profileUrl} target="_blank" rel="noreferrer" className="text-[10px] text-primary hover:underline">
                                                {t('detail.view_btn')}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-textSecondary">
                    <Icons.History size={14} /> {t('detail.history_log')}
                </h3>
                <div className="flex flex-col gap-2">
                    {snapshots.map((snap) => (
                        <div
                            key={snap.id}
                            onClick={() => onViewDeepDive(snap)}
                            className="flex cursor-pointer items-center justify-between rounded-lg border border-border bg-card p-3 transition hover:bg-cardHover hover:border-primary/50 group"
                        >
                            <div>
                                <p className="text-xs font-bold text-white">
                                    {new Date(snap.timestamp).toLocaleString()}
                                </p>
                                <p className="mt-0.5 text-[10px] text-textSecondary">
                                    <span className="text-primary font-bold">{snap.friendCount}</span> Connections
                                </p>
                            </div>
                            <Icons.Back size={16} className="rotate-180 text-textSecondary group-hover:text-primary transition-colors" />
                        </div>
                    ))}
                </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};