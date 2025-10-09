/**
 * History page (v1.4)
 * Shows all saved problem-solving sessions from IndexedDB
 * Tap row to view details or restore session
 */

import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { goBack, navigate } from '../app/router';
import { db } from '../lib/storage';
import { Icon } from '../components/Icon';
import { SwipeRow } from '../components/SwipeRow';
import { EmptyState } from '../components/EmptyState';

export function History() {
  const { t } = useTranslation();

  // Live query for history items (v1.4)
  const historyItems = useLiveQuery(
    () => db.history.orderBy('createdAt').reverse().toArray(),
    []
  );

  const handleOpenItem = (itemId: string) => {
    // Navigate to history detail page
    navigate(`history/${itemId}`);
  };

  const handleDeleteItem = async (itemId: string) => {
    await db.history.delete(itemId);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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
          <h1 className="text-xl font-semibold">{t('history.title')}</h1>
          <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {!historyItems || historyItems.length === 0 ? (
          <EmptyState
            icon="mdi:history"
            message={t('history.empty')}
            actionLabel={t('history.emptyAction')}
            onAction={() => navigate('solve')}
          />
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-800">
            {historyItems.map((item) => (
              <SwipeRow
                key={item.id}
                onDelete={() => handleDeleteItem(item.id)}
                deleteLabel={t('history.delete')}
              >
                <button
                  onClick={() => handleOpenItem(item.id)}
                  className="w-full tap-target p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{item.title}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {formatDate(item.createdAt)}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        Model: {item.modelUsed}
                      </p>
                    </div>
                    <Icon name="mdi:chevron-right" className="w-6 h-6 text-gray-400 flex-shrink-0" />
                  </div>
                </button>
              </SwipeRow>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
