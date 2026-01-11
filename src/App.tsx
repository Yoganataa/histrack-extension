import { useState, useEffect, useCallback } from 'react';
import { useStore } from './store/useStore';
import { useSettingsStore } from './store/useSettingsStore';
import { useTranslation } from './hooks/useTranslation';
import { MainLayout } from './components/layout/MainLayout';
import { Navbar, type TabType } from './components/layout/Navbar';
import { UserCard } from './components/features/UserCard';
import { DetailView } from './components/features/DetailView';
import { DeepDiveView } from './components/features/DeepDiveView';
import { EmptyState } from './components/ui/EmptyState';
import { Icons } from './components/ui/Icons';
import type { FriendSnapshot } from './domain/models';

function App() {
  const {
    profiles,
    isLoading,
    initialize,
    isSelectMode,
    selectedUserIds,
    setSelectMode,
    toggleSelect,
    selectAll,
    deleteSelectedProfiles,
    clearAllData,
    exportBackup,
    importBackup
  } = useStore();

  // FIX: Hanya ambil 't' karena toggleLanguage & language sudah dihandle di Navbar
  const { t } = useTranslation(); 
  const { initialize: initSettings } = useSettingsStore();

  const [activeTab, setActiveTab] = useState<TabType>('collection');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [viewingSnapshot, setViewingSnapshot] = useState<FriendSnapshot | null>(null);
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Status Validasi URL Tab Aktif
  const [isCurrentPageValid, setIsCurrentPageValid] = useState(false);

  useEffect(() => {
    initialize();
    initSettings();
  }, [initialize, initSettings]);

  const activeProfile = viewingProfileId ? profiles[viewingProfileId] : null;

  // --- LOGIKA VALIDASI URL ---
  const checkCurrentTab = useCallback(() => {
    if (!activeProfile) return;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTab = tabs[0];
      if (currentTab && currentTab.url) {
        // Validasi: URL harus mengandung ID user DAN path /friends
        const isValid = currentTab.url.includes(`/users/${activeProfile.user.userId}/friends`);
        setIsCurrentPageValid(isValid);
      } else {
        setIsCurrentPageValid(false);
      }
    });
  }, [activeProfile]);

  // Cek URL setiap kali masuk ke Detail View
  useEffect(() => {
    if (activeProfile) {
      checkCurrentTab();
    }
  }, [activeProfile, checkCurrentTab]);

  const filteredProfiles = Object.values(profiles)
    .filter(p => 
      p.user.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.user.username.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => b.lastScraped - a.lastScraped);

  const handleProfileClick = (id: string) => setViewingProfileId(id);
  
  const handleBackToCollection = () => {
    setViewingProfileId(null);
    setViewingSnapshot(null);
    setIsCurrentPageValid(false);
  };
  
  const handleBackToDetail = () => setViewingSnapshot(null);

  const handleExport = async () => {
    const data = await exportBackup();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stalblox-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImport = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;
        const text = await file.text();
        const success = await importBackup(text);
        if (success) alert('Data restored successfully!');
        else alert('Failed to restore data. Invalid format.');
    };
    input.click();
  };

  const handleReset = async () => {
    if (confirm(t('settings.confirm_reset'))) {
        await clearAllData();
        setIsSettingsOpen(false);
    }
  };

  // --- RENDER VIEWS ---

  if (viewingSnapshot && activeProfile) {
      return <DeepDiveView snapshot={viewingSnapshot} onBack={handleBackToDetail} />;
  }

// Bagian LEVEL 2 di src/App.tsx

  if (activeProfile) {
    return (
        <DetailView 
            profile={activeProfile} 
            onClose={handleBackToCollection} 
            onViewDeepDive={setViewingSnapshot}
            isScrapeEnabled={isCurrentPageValid}
            // Prop onScrape menerima callback 'done' yang dipanggil setelah content script selesai
            onScrape={(done) => {
                chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                    const currentTab = tabs[0];
                    if (currentTab?.id) {
                        // Kirim pesan ke content script
                        chrome.tabs.sendMessage(currentTab.id, { type: 'START_SCRAPE' }, (response) => {
                            // Response diterima dari sendResponse di content script
                            // Saat ini terjadi, proses scraping (looping) sudah selesai
                            console.log('[App] Scrape complete:', response);
                            done(); // Matikan loading state di UI
                        });
                    } else {
                        done();
                    }
                });
            }}
            onOpenFriendsPage={() => {
                const url = `https://www.roblox.com/users/${activeProfile.user.userId}/friends`;
                chrome.tabs.create({ url });
            }}
        />
    );
  }

  return (
    <MainLayout>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSelectMode={isSelectMode}
        selectedCount={selectedUserIds.size}
        totalCount={filteredProfiles.length}
        onCancelSelect={() => setSelectMode(false)}
        onToggleSelectAll={() => selectAll()}
        onDeleteSelected={deleteSelectedProfiles}
      />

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
            placeholder={t('home.search_placeholder')}
            className="w-full rounded-xl border border-border bg-card py-2 pl-10 pr-3 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50 placeholder:text-textSecondary/50 text-textPrimary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-20 scrollbar-thin">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center text-textSecondary animate-pulse flex-col gap-2">
            <Icons.Refresh className="animate-spin text-primary" size={24} />
            <span className="text-xs">Loading data...</span>
          </div>
        ) : (
          <>
            {activeTab === 'collection' && (
              filteredProfiles.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 pb-4">
                  {filteredProfiles.map((profile) => (
                    <UserCard
                      key={profile.user.userId}
                      profile={profile}
                      isSelectMode={isSelectMode}
                      isSelected={selectedUserIds.has(profile.user.userId)}
                      onSelect={toggleSelect}
                      onClick={handleProfileClick}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  message={searchQuery 
                    ? `${t('home.no_users')} "${searchQuery}"` 
                    : t('home.start_guide')
                  }
                  icon={Icons.Collection}
                />
              )
            )}

            {activeTab === 'history' && (
                <div className="text-center py-10 text-textSecondary text-xs">
                    <p>{t('detail.history_log')}</p>
                    <p className="opacity-50 mt-1">(Global history view under construction)</p>
                </div>
            )}
          </>
        )}
      </div>

      {!isSelectMode && !viewingProfileId && (
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="absolute bottom-6 right-6 h-14 w-14 bg-primary rounded-full shadow-[0_8px_20px_rgba(108,99,255,0.4)] flex items-center justify-center text-white hover:scale-105 active:scale-95 transition z-50"
          >
              <Icons.Settings size={24} />
          </button>
      )}

      {isSettingsOpen && (
          <>
            <div className="absolute inset-0 bg-black/60 z-[60] backdrop-blur-sm" onClick={() => setIsSettingsOpen(false)} />
            
            <div className="absolute bottom-0 left-0 w-full bg-[#151518] rounded-t-3xl z-[70] p-6 animate-slideUp border-t border-white/10">
                <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-6" />
                <h3 className="text-lg font-bold mb-6 text-center">{t('settings.title')}</h3>
                
                <div className="space-y-4">
                    {/* Data Management */}
                    <div className="p-4 border border-border rounded-xl bg-white/5">
                        <h4 className="text-sm font-bold mb-3 text-textSecondary">{t('settings.data_mgmt')}</h4>
                        <div className="flex gap-2">
                            <button onClick={handleExport} className="flex-1 btn bg-card border border-border hover:bg-white/5 flex items-center justify-center gap-2">
                                <Icons.Export size={16} /> {t('settings.export')}
                            </button>
                            <button onClick={handleImport} className="flex-1 btn bg-card border border-border hover:bg-white/5 flex items-center justify-center gap-2">
                                <Icons.Import size={16} /> {t('settings.import')}
                            </button>
                        </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="p-4 border border-danger/30 rounded-xl bg-danger/5">
                        <h4 className="text-sm font-bold mb-3 text-danger">{t('settings.danger_zone')}</h4>
                        <button 
                            onClick={handleReset}
                            className="w-full btn border border-danger text-danger hover:bg-danger/10"
                        >
                            {t('settings.reset_all')}
                        </button>
                    </div>
                </div>
                
                <div className="mt-8 text-center text-[10px] text-textSecondary opacity-50">
                    Stalblox v0.0.1
                </div>
            </div>
          </>
      )}
    </MainLayout>
  );
}

export default App;