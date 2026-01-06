import { useSettingsStore } from '../store/useSettingsStore';
import en from '../locales/en.json';
import id from '../locales/id.json';

const locales = { en, id };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getNestedValue(obj: any, path: string): string {
  return path.split('.').reduce((prev, curr) => {
    return prev ? prev[curr] : null;
  }, obj) as string;
}

export const useTranslation = () => {
  const { language } = useSettingsStore();
  const activeLocale = locales[language];

  const t = (key: string, params?: Record<string, string | number>) => {
    let text = getNestedValue(activeLocale, key);

    if (!text && language !== 'en') {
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

  return { t, language };
};
