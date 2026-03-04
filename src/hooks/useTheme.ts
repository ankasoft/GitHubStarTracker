import { useEffect } from 'react';
import { useUIStore } from '../stores/uiStore';
import { getPreferences, updatePreferences } from '../services/db';

export function useTheme() {
  const { theme, setTheme } = useUIStore();

  useEffect(() => {
    // Load preferences from DB
    async function loadPreferences() {
      const prefs = await getPreferences();
      if (prefs) {
        setTheme(prefs.theme);
      }
    }

    loadPreferences();
  }, [setTheme]);

  const updateTheme = async (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme);
    await updatePreferences({ theme: newTheme });
  };

  return { theme, setTheme: updateTheme };
}
