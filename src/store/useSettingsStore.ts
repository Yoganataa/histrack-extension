import { create } from 'zustand';
import { STORAGE_KEYS } from '../domain/models';

export type Language = 'en' | 'id';

interface SettingsData {
  language?: Language;
}

interface SettingsState {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  initialize: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  language: 'en', // Default to English

  initialize: async () => {
    try {
      const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
      // Explicitly cast the result to any or a specific type to access properties safely
      const settings = (result[STORAGE_KEYS.SETTINGS] as SettingsData) || {};
      
      if (settings.language) {
        set({ language: settings.language });
      }
    } catch (error) {
      console.error('Failed to load language settings:', error);
    }
  },

  setLanguage: async (lang: Language) => {
    try {
      set({ language: lang });
      
      const result = await chrome.storage.local.get(STORAGE_KEYS.SETTINGS);
      const currentSettings = (result[STORAGE_KEYS.SETTINGS] as SettingsData) || {};
      
      await chrome.storage.local.set({ 
        [STORAGE_KEYS.SETTINGS]: { ...currentSettings, language: lang } 
      });
    } catch (error) {
      console.error('Failed to save language settings:', error);
    }
  },
}));