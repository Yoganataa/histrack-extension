import { create } from 'zustand';

type Language = 'en' | 'id';

interface SettingsState {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  initialize: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  language: 'id',

  initialize: async () => {
    try {
      const result = await chrome.storage.local.get(['language']);
      if (result.language) {
        set({ language: result.language as Language });
      }
    } catch (error) {
      console.error('Failed to load language settings:', error);
    }
  },

  setLanguage: async (lang: Language) => {
    try {
      set({ language: lang });
      await chrome.storage.local.set({ language: lang });
    } catch (error) {
      console.error('Failed to save language settings:', error);
    }
  },
}));
