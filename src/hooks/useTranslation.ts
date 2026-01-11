import { useSettingsStore } from '../store/useSettingsStore';
import en from '../locales/en.json';
import id from '../locales/id.json';

// Define the type for our locale data structure
const locales = { en, id } as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getNestedValue(obj: any, path: string): string {
  if (!obj) return '';
  return path.split('.').reduce((prev, curr) => {
    return prev ? prev[curr] : null;
  }, obj) as string;
}

export const useTranslation = () => {
  const { language, setLanguage } = useSettingsStore();
  
  // Safety check: Ensure language is a valid key, default to 'en' if somehow invalid
  const validLanguage = (language in locales) ? language : 'en';
  const activeLocale = locales[validLanguage];

  const t = (key: string, params?: Record<string, string | number>) => {
    let text = getNestedValue(activeLocale, key);

    // Fallback to English if translation is missing
    if (!text && validLanguage !== 'en') {
      text = getNestedValue(locales.en, key);
    }

    if (!text) return key;

    if (params) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        text = text.replace(new RegExp(`{${paramKey}}`, 'g'), String(paramValue));
      });
    }

    return text;
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'id' : 'en';
    setLanguage(newLang);
  };

  return { t, language, setLanguage, toggleLanguage };
};