/**
 * Main App component with theme provider
 * v1.9: Migrates old/bad endpoints on boot
 */

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../state/useSettings';
import { Router } from './router';
import { normalizeEndpoint } from '../lib/net';

function App() {
  const { i18n } = useTranslation();
  const { preferences } = useSettings();

  // v1.9: Migrate bad endpoints on boot
  useEffect(() => {
    const settings = useSettings.getState();

    // Fix vision endpoint if needed
    try {
      const fixedVision = normalizeEndpoint(settings.vision.baseURL || 'https://api.openai.com/v1', '/')
        .replace(/\/+$/, '');
      if (fixedVision !== settings.vision.baseURL) {
        settings.setVisionBaseURL(fixedVision);
      }
    } catch {
      // Keep as-is but UI will show error
    }

    // Fix solving endpoint if needed
    try {
      const fixedSolving = normalizeEndpoint(settings.solving.baseURL || 'https://api.openai.com/v1', '/')
        .replace(/\/+$/, '');
      if (fixedSolving !== settings.solving.baseURL) {
        settings.setSolvingBaseURL(fixedSolving);
      }
    } catch {
      // Keep as-is but UI will show error
    }
  }, []);

  // Sync i18n locale
  useEffect(() => {
    i18n.changeLanguage(preferences.locale);
  }, [preferences.locale, i18n]);

  return (
    <div className="h-full w-full overflow-hidden">
      <Router />
    </div>
  );
}

export default App;
