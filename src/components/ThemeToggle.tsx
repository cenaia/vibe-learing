/**
 * Theme toggle component
 * Supports light, dark, and system preferences
 */

import { useEffect } from 'react';
import { useSettings } from '../state/useSettings';
import { Icon } from './Icon';

export function ThemeToggle() {
  const { preferences, setTheme } = useSettings();
  const { theme } = preferences;

  // Apply theme to HTML element
  useEffect(() => {
    const root = document.documentElement;

    if (theme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  const cycleTheme = () => {
    const themes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    setTheme(nextTheme);
  };

  const getIcon = () => {
    switch (theme) {
      case 'light':
        return 'mdi:white-balance-sunny';
      case 'dark':
        return 'mdi:moon-waning-crescent';
      case 'system':
        return 'mdi:laptop';
      default:
        return 'mdi:theme-light-dark';
    }
  };

  return (
    <button
      onClick={cycleTheme}
      className="tap-target p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      aria-label="Toggle theme"
    >
      <Icon name={getIcon()} className="w-6 h-6" />
    </button>
  );
}
