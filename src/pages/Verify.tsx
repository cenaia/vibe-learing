/**
 * Verify page
 * Optional textareas: Your Steps, Extra Info/Requests
 * Button: Start Solving (gated on OCR completion)
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { goBack, navigate } from '../app/router';
import { Icon } from '../components/Icon';
import { useSessions } from '../state/useSessions';

export function Verify() {
  const { t } = useTranslation();
  const sessions = useSessions();

  const [userSteps, setUserSteps] = useState(sessions.userSteps);
  const [extraInfo, setExtraInfo] = useState(sessions.extraInfo);

  const handleStartSolving = () => {
    sessions.setUserSteps(userSteps);
    sessions.setExtraInfo(extraInfo);
    navigate('solve');
  };

  // Allow solving even without OCR if user has manually entered text
  const canStartSolving = sessions.ocrCompleted || sessions.problemText.length > 0;

  return (
    <div className="h-full flex flex-col bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
      {/* Header */}
      <div className="sticky top-0 bg-light-bg dark:bg-dark-bg border-b border-light-border dark:border-dark-border z-10">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={goBack}
            className="tap-target p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <Icon name="mdi:arrow-left" className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-semibold">{t('verify.title')}</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Your Steps (Optional) */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">{t('verify.yourSteps')}</label>
          <textarea
            value={userSteps}
            onChange={(e) => setUserSteps(e.target.value)}
            placeholder={t('verify.yourSteps')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          />
        </div>

        {/* Extra Info/Requests (Optional) */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">{t('verify.extraInfo')}</label>
          <textarea
            value={extraInfo}
            onChange={(e) => setExtraInfo(e.target.value)}
            placeholder={t('verify.extraInfo')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          />
        </div>

        {/* Warning if no OCR completed and no problem text */}
        {!canStartSolving && (
          <p className="text-center text-sm text-orange-600 dark:text-orange-400">
            {t('verify.ocrRequired')}
          </p>
        )}

        {/* Start Solving Button */}
        <button
          onClick={handleStartSolving}
          disabled={!canStartSolving}
          className="w-full tap-target py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
        >
          {t('verify.startSolving')}
        </button>
      </div>
    </div>
  );
}
