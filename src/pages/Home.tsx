/**
 * Home page with three large buttons: Start, History, Settings
 * Minimal palette, dark mode default with black background
 * Footer GitHub icon
 */

import { useTranslation } from 'react-i18next';
import { navigate } from '../app/router';
import { Icon } from '../components/Icon';
import { ThemeToggle } from '../components/ThemeToggle';
import { useSessions } from '../state/useSessions';

export function Home() {
  const { t } = useTranslation();
  const { clearPrepareData } = useSessions();

  const handleStart = () => {
    clearPrepareData();
    navigate('solve');
  };

  return (
    <div className="h-full flex flex-col bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
      {/* Header with theme toggle */}
      <div className="flex justify-end p-4">
        <ThemeToggle />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 pb-24">
        <h1 className="text-4xl font-bold mb-2 text-center">Vibe Learning</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-12 text-center">
          开始解题
        </p>

        <div className="w-full max-w-md space-y-4">
          {/* Start Solving Button */}
          <button
            onClick={handleStart}
            className="w-full tap-target py-6 px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xl font-semibold transition-colors shadow-lg"
          >
            <div className="flex items-center justify-center gap-3">
              <Icon name="mdi:pencil" className="w-8 h-8" />
              <span>{t('home.start')}</span>
            </div>
          </button>

          {/* History Button */}
          <button
            onClick={() => navigate('history')}
            className="w-full tap-target py-6 px-8 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-2xl text-xl font-semibold transition-colors"
          >
            <div className="flex items-center justify-center gap-3">
              <Icon name="mdi:history" className="w-8 h-8" />
              <span>{t('home.history')}</span>
            </div>
          </button>

          {/* Settings Button */}
          <button
            onClick={() => navigate('settings')}
            className="w-full tap-target py-6 px-8 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-2xl text-xl font-semibold transition-colors"
          >
            <div className="flex items-center justify-center gap-3">
              <Icon name="mdi:cog" className="w-8 h-8" />
              <span>{t('home.settings')}</span>
            </div>
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 flex justify-center items-center">
        <a
          href="https://github.com/cenaia/vibe-learning"
          target="_blank"
          rel="noopener noreferrer"
          className="tap-target p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          aria-label="GitHub"
        >
          <Icon name="mdi:github" className="w-8 h-8" />
        </a>
      </div>
    </div>
  );
}
