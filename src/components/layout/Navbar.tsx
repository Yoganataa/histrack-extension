import React from 'react';
import { Icons } from '../ui/Icons';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { useSettingsStore } from '../../store/useSettingsStore';

export type TabType = 'collection' | 'history' | 'schedule';

interface NavbarProps {
  activeTab: TabType;

  setActiveTab: (tab: TabType) => void;

  isSelectMode: boolean;

  selectedCount: number;

  totalCount: number;

  onCancelSelect: () => void;

  onToggleSelectAll: () => void;

  onDeleteSelected: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isSelectMode,
  selectedCount,
  totalCount,
  onCancelSelect,
  onToggleSelectAll,
  onDeleteSelected,
}) => {
  const { t } = useTranslation();
  const { language, setLanguage } = useSettingsStore();

  const toggleLanguage = () => {
    setLanguage(language === 'id' ? 'en' : 'id');
  };

  return (
    <nav className="sticky top-0 z-20 flex h-[56px] items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur shadow-sm select-none">
      {}
      {isSelectMode ? (
        <div className="flex w-full items-center gap-3 animate-fadeIn uppercase">
          <button
            onClick={onCancelSelect}
            className="rounded px-3 py-1.5 text-xs font-bold text-textSecondary hover:bg-white/10 hover:text-white transition uppercase tracking-wider"
          >
            {t('common.cancel')}
          </button>

          <div className="flex-1 text-center text-sm font-bold text-white uppercase tracking-wider">
            {selectedCount} {t('common.selected')}
          </div>

          <button
            onClick={onToggleSelectAll}
            className="p-2 text-textSecondary hover:text-white transition"
            title={selectedCount === totalCount ? t('nav.unselect_all') : t('nav.select_all')}
          >
            {selectedCount === totalCount && totalCount > 0 ? (
              <Icons.Check size={20} className="text-primary" />
            ) : (
              <Icons.Uncheck size={20} />
            )}
          </button>

          <button
            onClick={onDeleteSelected}
            disabled={selectedCount === 0}
            className={`rounded p-2 transition ${
              selectedCount > 0
                ? 'text-red-500 hover:bg-red-500/10'
                : 'cursor-not-allowed opacity-30 text-textSecondary'
            }`}
            title={t('nav.delete_selected')}
          >
            <Icons.Delete size={18} />
          </button>
        </div>
      ) : (
        <>
          <div className="flex h-full flex-1 gap-1">
            {}
            <TabButton
              isActive={activeTab === 'collection'}
              onClick={() => setActiveTab('collection')}
              icon={Icons.Library}
              label={t('nav.collection')}
            />
            <TabButton
              isActive={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              icon={Icons.History}
              label={t('nav.history')}
            />
            <TabButton
              isActive={activeTab === 'schedule'}
              onClick={() => setActiveTab('schedule')}
              icon={Icons.Schedule}
              label={t('nav.schedule')}
            />
          </div>

          <div className="flex items-center gap-1 pl-2 border-l border-white/5 ml-2">
            {}
            <button
              onClick={toggleLanguage}
              className="rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-textSecondary hover:text-white hover:bg-white/5 transition border border-white/10"
              title="Switch Language"
            >
              {language}
            </button>

            {}
            {}
          </div>
        </>
      )}
    </nav>
  );
};

const TabButton = ({
  isActive,
  onClick,
  icon: Icon,
  label,
}: {
  isActive: boolean;
  onClick: () => void;
  icon: LucideIcon;
  label: string;
}) => (
  <button
    onClick={onClick}
    className={`flex-1 relative flex h-full items-center justify-center gap-2 text-xs font-bold transition whitespace-nowrap ${
      isActive ? 'text-primary' : 'text-textSecondary hover:text-textPrimary hover:bg-white/5'
    }`}
  >
    <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
    {}
    <span className="uppercase tracking-widest text-[10px]">{label}</span>

    {isActive && (
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[3px] w-8 rounded-t-full bg-primary shadow-[0_-2px_10px_rgba(108,92,231,0.5)]" />
    )}
  </button>
);
