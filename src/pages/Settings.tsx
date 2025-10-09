/**
 * Settings page
 * Two model configs (Vision & Solving), Theme toggle, Language selector, Export/Import
 * v1.9: Auto-correct endpoint URLs (ttps://, missing scheme, etc.)
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { goBack } from '../app/router';
import { useSettings } from '../state/useSettings';
import { Icon } from '../components/Icon';
import { ThemeToggle } from '../components/ThemeToggle';
import { sanitizeEndpointInput } from '../lib/net';

export function Settings() {
  const { t, i18n } = useTranslation();
  const settings = useSettings();

  // Vision model state
  const [visionBaseURL, setVisionBaseURL] = useState(settings.vision.baseURL);
  const [visionApiKey, setVisionApiKey] = useState(settings.vision.apiKey);
  const [visionModel, setVisionModel] = useState(settings.vision.model);
  const [visionSystemPrompt, setVisionSystemPrompt] = useState(settings.vision.systemPrompt);
  const [visionUrlError, setVisionUrlError] = useState<string | undefined>();

  // Solving model state
  const [solvingBaseURL, setSolvingBaseURL] = useState(settings.solving.baseURL);
  const [solvingApiKey, setSolvingApiKey] = useState(settings.solving.apiKey);
  const [solvingModel, setSolvingModel] = useState(settings.solving.model);
  const [solvingSystemPrompt, setSolvingSystemPrompt] = useState(settings.solving.systemPrompt);
  const [solvingUrlError, setSolvingUrlError] = useState<string | undefined>();

  const [exportScope, setExportScope] = useState<'conversations' | 'settings' | 'everything'>('conversations');
  const [showKeysWarning, setShowKeysWarning] = useState(false);

  // v1.9: Validate and auto-correct endpoint URLs
  const handleVisionUrlBlur = () => {
    const { value, error } = sanitizeEndpointInput(visionBaseURL);
    setVisionUrlError(error);
    if (!error) {
      setVisionBaseURL(value);
      settings.setVisionBaseURL(value);
    }
  };

  const handleSolvingUrlBlur = () => {
    const { value, error } = sanitizeEndpointInput(solvingBaseURL);
    setSolvingUrlError(error);
    if (!error) {
      setSolvingBaseURL(value);
      settings.setSolvingBaseURL(value);
    }
  };

  const handleLanguageChange = (locale: 'en' | 'zh') => {
    settings.setLocale(locale);
    i18n.changeLanguage(locale);
  };

  const handleExport = async () => {
    if (settings.exportIncludeAPIKeys && !showKeysWarning) {
      setShowKeysWarning(true);
      return;
    }
    // TODO: Implement export logic
    console.log('Export:', exportScope, settings.exportIncludeAPIKeys);
    setShowKeysWarning(false);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // TODO: Implement import logic
      console.log('Import:', file.name);
    }
  };

  return (
    <div className="h-full flex flex-col bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-light-bg dark:bg-dark-bg border-b border-light-border dark:border-dark-border z-10">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={goBack}
            className="tap-target p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <Icon name="mdi:arrow-left" className="w-6 h-6" />
          </button>
          <h1 className="text-xl font-semibold">{t('settings.title')}</h1>
          <ThemeToggle />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 space-y-8">
        {/* Vision Model Section */}
        <div className="space-y-4 pb-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold">{t('settings.visionTitle')}</h2>

          <div className="space-y-2">
            <label className="block text-sm font-medium">{t('settings.baseURL')}</label>
            <input
              type="text"
              value={visionBaseURL}
              onChange={(e) => {
                setVisionBaseURL(e.target.value);
                setVisionUrlError(undefined);
              }}
              onBlur={handleVisionUrlBlur}
              placeholder={t('settings.baseURLPlaceholder')}
              className={`w-full px-4 py-3 rounded-lg border ${
                visionUrlError
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-700'
              } bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            {visionUrlError && (
              <p className="text-sm text-red-600 dark:text-red-400">{visionUrlError}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">{t('settings.token')}</label>
            <input
              type="password"
              value={visionApiKey}
              onChange={(e) => setVisionApiKey(e.target.value)}
              onBlur={() => settings.setVisionApiKey(visionApiKey)}
              placeholder={t('settings.tokenPlaceholder')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">{t('settings.model')}</label>
            <input
              type="text"
              value={visionModel}
              onChange={(e) => setVisionModel(e.target.value)}
              onBlur={() => settings.setVisionModel(visionModel)}
              placeholder={t('settings.modelPlaceholder')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">{t('settings.systemPrompt')}</label>
              <button
                onClick={() => {
                  settings.resetVisionSystemPrompt();
                  setVisionSystemPrompt(settings.vision.systemPrompt);
                }}
                className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded transition-colors"
              >
                {t('settings.defaultButton')}
              </button>
            </div>
            <textarea
              value={visionSystemPrompt}
              onChange={(e) => setVisionSystemPrompt(e.target.value)}
              onBlur={() => settings.setVisionSystemPrompt(visionSystemPrompt)}
              placeholder={t('settings.systemPromptPlaceholder')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
            />
          </div>
        </div>

        {/* Solving Model Section */}
        <div className="space-y-4 pb-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold">{t('settings.solvingTitle')}</h2>

          <div className="space-y-2">
            <label className="block text-sm font-medium">{t('settings.baseURL')}</label>
            <input
              type="text"
              value={solvingBaseURL}
              onChange={(e) => {
                setSolvingBaseURL(e.target.value);
                setSolvingUrlError(undefined);
              }}
              onBlur={handleSolvingUrlBlur}
              placeholder={t('settings.baseURLPlaceholder')}
              className={`w-full px-4 py-3 rounded-lg border ${
                solvingUrlError
                  ? 'border-red-500 dark:border-red-500'
                  : 'border-gray-300 dark:border-gray-700'
              } bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            {solvingUrlError && (
              <p className="text-sm text-red-600 dark:text-red-400">{solvingUrlError}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">{t('settings.token')}</label>
            <input
              type="password"
              value={solvingApiKey}
              onChange={(e) => setSolvingApiKey(e.target.value)}
              onBlur={() => settings.setSolvingApiKey(solvingApiKey)}
              placeholder={t('settings.tokenPlaceholder')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">{t('settings.model')}</label>
            <input
              type="text"
              value={solvingModel}
              onChange={(e) => setSolvingModel(e.target.value)}
              onBlur={() => settings.setSolvingModel(solvingModel)}
              placeholder={t('settings.modelPlaceholder')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">{t('settings.systemPrompt')}</label>
              <button
                onClick={() => {
                  settings.resetSolvingSystemPrompt();
                  setSolvingSystemPrompt(settings.solving.systemPrompt);
                }}
                className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded transition-colors"
              >
                {t('settings.defaultButton')}
              </button>
            </div>
            <textarea
              value={solvingSystemPrompt}
              onChange={(e) => setSolvingSystemPrompt(e.target.value)}
              onBlur={() => settings.setSolvingSystemPrompt(solvingSystemPrompt)}
              placeholder={t('settings.systemPromptPlaceholder')}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
            />
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t('settings.legal')}
          </p>
        </div>

        {/* Theme */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">{t('settings.theme')}</label>
          <div className="flex gap-2">
            {(['light', 'dark', 'system'] as const).map((theme) => (
              <button
                key={theme}
                onClick={() => settings.setTheme(theme)}
                className={`flex-1 tap-target py-2 px-4 rounded-lg border transition-colors ${
                  settings.preferences.theme === theme
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {t(`settings.${theme}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">{t('settings.language')}</label>
          <div className="flex gap-2">
            {(['en', 'zh'] as const).map((locale) => (
              <button
                key={locale}
                onClick={() => handleLanguageChange(locale)}
                className={`flex-1 tap-target py-2 px-4 rounded-lg border transition-colors ${
                  settings.preferences.locale === locale
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {locale === 'en' ? 'English' : '中文'}
              </button>
            ))}
          </div>
        </div>

        {/* Fast Math Mode */}
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.preferences.fastMathMode}
              onChange={(e) => settings.setFastMathMode(e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 dark:border-gray-700 text-blue-600 focus:ring-2 focus:ring-blue-500"
            />
            <div>
              <div className="text-sm font-medium">{t('settings.fastMathMode')}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{t('settings.fastMathModeHelp')}</div>
            </div>
          </label>
        </div>

        {/* Export */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">{t('settings.export')}</label>
          <div className="space-y-2">
            {(['conversations', 'settings', 'everything'] as const).map((scope) => (
              <label key={scope} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="exportScope"
                  checked={exportScope === scope}
                  onChange={() => setExportScope(scope)}
                  className="w-4 h-4"
                />
                <span>{t(`settings.${scope === 'settings' ? 'settingsOnly' : scope}`)}</span>
              </label>
            ))}
            <label className="flex items-center gap-2 ml-6">
              <input
                type="checkbox"
                checked={settings.exportIncludeAPIKeys}
                onChange={(e) => settings.setExportIncludeAPIKeys(e.target.checked)}
                className="w-4 h-4"
              />
              <span>{t('settings.includeKeys')}</span>
            </label>
          </div>

          {/* Warning for including API keys */}
          {showKeysWarning && (
            <div className="p-4 bg-orange-100 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700 rounded-lg">
              <p className="text-sm text-orange-800 dark:text-orange-200">
                {t('settings.includeKeysWarning')}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={handleExport}
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm"
                >
                  {t('common.confirm')}
                </button>
                <button
                  onClick={() => setShowKeysWarning(false)}
                  className="px-4 py-2 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600 rounded-lg text-sm"
                >
                  {t('common.cancel')}
                </button>
              </div>
            </div>
          )}

          <button
            onClick={handleExport}
            className="w-full tap-target py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            {t('settings.export')}
          </button>
        </div>

        {/* Import */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">{t('settings.import')}</label>
          <label className="block w-full tap-target py-3 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg text-center cursor-pointer transition-colors">
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            {t('settings.import')}
          </label>
        </div>
      </div>
    </div>
  );
}
