import { useState, useEffect, useMemo } from 'react';
import { useStore } from './store/useStore';
import { MainLayout } from './components/layout/MainLayout';
import { useTranslation } from './hooks/useTranslation';
import { useSettingsStore } from './store/useSettingsStore';
import { Navbar, type TabType } from './components/layout/Navbar';
import { AnimeCard } from './components/features/AnimeCard';
import { HistoryItem } from './components/features/HistoryItem';
import { ScheduleList } from './components/features/ScheduleList';
import { DetailView } from './components/features/DetailView';
import { EmptyState } from './components/ui/EmptyState';
import { Icons } from './components/ui/Icons';

function App() {
  const {
    library,
    history,
    schedule,
    isLoading,
    initialize,
    isSelectMode,
    selectedSlugs,
    selectedHistoryKeys,
    updateInfo,
    setSelectMode,
    toggleSelect,
    toggleSelectHistory,
    selectAll,
    selectAllHistory,
    deleteSelected,
    deleteSelectedHistory,
    fetchEpisodesForAnime,

    clearActiveEpisodes,
  } = useStore();

  const { initialize: initSettings } = useSettingsStore();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState<TabType>('collection');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingSlug, setViewingSlug] = useState<string | null>(null);

  useEffect(() => {
    initialize();
    initSettings();
  }, [initialize, initSettings]);

  const handleAnimeClick = (slug: string) => {
    setViewingSlug(slug);
    fetchEpisodesForAnime(slug);
  };

  const handleCloseDetail = () => {
    setViewingSlug(null);
    clearActiveEpisodes();
  };

  const openUrl = (url: string) => chrome.tabs.create({ url });

  const filteredLibrary = useMemo(() => {
    return Object.values(library)
      .filter((anime) => anime.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => b.lastInteractAt - a.lastInteractAt);
  }, [library, searchQuery]);

  const filteredHistory = useMemo(() => {
    return history.filter(
      (log) =>
        log.animeTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.episodeTitle.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [history, searchQuery]);

  const viewingAnime = viewingSlug ? library[viewingSlug] : null;

  if (viewingAnime) {
    return <DetailView anime={viewingAnime} onClose={handleCloseDetail} openUrl={openUrl} />;
  }

  const getSearchPlaceholder = () => {
    if (activeTab === 'collection') return t('common.search_collection');
    if (activeTab === 'history') return t('common.search_history');
    return t('common.search_schedule');
  };

  const handleDeleteSelected = () => {
    if (activeTab === 'collection') {
      if (confirm(t('dialog.delete_confirm', { count: selectedSlugs.size }))) {
        deleteSelected();
      }
    } else if (activeTab === 'history') {
      if (confirm(t('dialog.delete_confirm', { count: selectedHistoryKeys.size }))) {
        deleteSelectedHistory();
      }
    }
  };

  return (
    <MainLayout>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSelectMode={isSelectMode}
        selectedCount={activeTab === 'collection' ? selectedSlugs.size : selectedHistoryKeys.size}
        totalCount={activeTab === 'collection' ? filteredLibrary.length : filteredHistory.length}
        onCancelSelect={() => setSelectMode(false)}
        onToggleSelectAll={() => {
          if (activeTab === 'collection') {
            selectAll(filteredLibrary.map((a) => a.slug));
          } else if (activeTab === 'history') {
            selectAllHistory(filteredHistory.map((h) => h.episodeSlug));
          }
        }}
        onDeleteSelected={handleDeleteSelected}
      />

      {updateInfo.available && !isSelectMode && (
        <div className="bg-primary/20 border-b border-primary/30 px-4 py-2 flex items-center justify-between animate-slideIn">
          <div className="flex items-center gap-2 text-xs text-white">
            <Icons.Warning size={14} className="text-primary animate-pulse" />
            <span>
              {t('dialog.update_available')} <b>{updateInfo.version}</b>
            </span>
          </div>
          <button
            onClick={() => openUrl(updateInfo.url)}
            className="text-[10px] bg-primary text-white px-2 py-1 rounded font-bold hover:bg-primary-hover transition shadow-sm"
          >
            {t('common.update')}
          </button>
        </div>
      )}

      <div className="sticky top-[56px] z-10 bg-bg p-3 shadow-sm">
        <div className="relative group">
          <Icons.Search
            size={16}
            className="absolute left-3 top-2.5 text-textSecondary group-focus-within:text-primary transition-colors"
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={isSelectMode}
            placeholder={getSearchPlaceholder()}
            className="w-full rounded-xl border border-border bg-card py-2 pl-10 pr-3 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50 placeholder:text-textSecondary/50 text-textPrimary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-3 scrollbar-thin">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center text-textSecondary animate-pulse flex-col gap-2">
            <Icons.Refresh className="animate-spin text-primary" size={24} />
            <span className="text-xs">{t('common.loading')}</span>
          </div>
        ) : (
          <>
            {activeTab === 'collection' &&
              (filteredLibrary.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 pb-4">
                  {filteredLibrary.map((anime) => (
                    <AnimeCard
                      key={anime.slug}
                      anime={anime}
                      isSelectMode={isSelectMode}
                      isSelected={selectedSlugs.has(anime.slug)}
                      onSelect={(slug) => {
                        if (!isSelectMode) setSelectMode(true);
                        toggleSelect(slug);
                      }}
                      onClick={handleAnimeClick}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  message={
                    searchQuery
                      ? t('empty.no_results') + ' "' + searchQuery + '"'
                      : t('empty.collection_desc')
                  }
                  icon={Icons.Library}
                  action={
                    !searchQuery && (
                      <button
                        onClick={() => openUrl('https://otakudesu.best')}
                        className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-hover transition-colors"
                      >
                        Buka Otakudesu
                      </button>
                    )
                  }
                />
              ))}

            {activeTab === 'history' &&
              (filteredHistory.length > 0 ? (
                <div className="flex flex-col gap-2 pb-4">
                  {filteredHistory.map((log, i) => (
                    <HistoryItem
                      key={`${log.episodeSlug}-${i}`}
                      log={log}
                      openUrl={openUrl}
                      isSelectMode={isSelectMode}
                      isSelected={selectedHistoryKeys.has(log.episodeSlug)}
                      onSelect={() => {
                        if (!isSelectMode) setSelectMode(true);
                        toggleSelectHistory(log.episodeSlug);
                      }}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  message={
                    searchQuery
                      ? t('empty.no_results') + ' "' + searchQuery + '"'
                      : t('empty.history_desc')
                  }
                  icon={Icons.History}
                />
              ))}

            {activeTab === 'schedule' && (
              <ScheduleList
                schedule={schedule}
                searchQuery={searchQuery}
                openUrl={openUrl}
                collection={library}
              />
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}

export default App;
