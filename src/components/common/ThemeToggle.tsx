import { useUIStore } from '../../stores/uiStore';
import clsx from 'clsx';

const themes = [
  { value: 'light', icon: '☀️' },
  { value: 'dark', icon: '🌙' },
  { value: 'system', icon: '💻' },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useUIStore();

  return (
    <div className="flex items-center gap-2">
      {themes.map((t) => (
        <button
          key={t.value}
          onClick={() => setTheme(t.value)}
          className={clsx(
            'p-2 rounded-lg transition-colors',
            theme === t.value
              ? 'bg-gray-200 dark:bg-gray-700'
              : 'hover:bg-gray-100 dark:hover:bg-gray-800'
          )}
          title={`Set ${t.value} theme`}
        >
          {t.icon}
        </button>
      ))}
    </div>
  );
}
