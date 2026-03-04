import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getPreferences, updatePreferences } from '../services/db';
import { useUIStore } from '../stores/uiStore';

export function useLanguage() {
  const { i18n } = useTranslation();
  const { language, setLanguage } = useUIStore();

  useEffect(() => {
    async function loadLanguage() {
      const prefs = await getPreferences();
      if (prefs?.language) {
        i18n.changeLanguage(prefs.language);
        setLanguage(prefs.language);
      } else {
        const browserLang = navigator.language.split('-')[0];
        const supportedLangs = ['en', 'tr'];
        const defaultLang = supportedLangs.includes(browserLang) ? browserLang : 'en';
        i18n.changeLanguage(defaultLang);
        setLanguage(defaultLang);
      }
    }

    loadLanguage();
  }, [i18n, setLanguage]);

  const changeLanguage = async (lng: string) => {
    await i18n.changeLanguage(lng);
    setLanguage(lng);
    await updatePreferences({ language: lng });
  };

  return { language, changeLanguage };
}
