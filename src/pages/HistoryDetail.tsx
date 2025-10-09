/**
 * HistoryDetail page (v1.7 - fully interactive)
 * Shows history item with full interactivity:
 * - View OCR text, system prompt, raw thinking
 * - Render Markdown + LaTeX on demand
 * - Send follow-up questions
 * - Copy, interrupt, ask again
 */

import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { goBack } from '../app/router';
import { db } from '../lib/storage';
import { HistoryItem, Turn } from '../types/schema';
import { Icon } from '../components/Icon';
import { useSettings } from '../state/useSettings';
import { solveProblem } from '../lib/solve';
import ThinkingRenderedBox from '../components/ThinkingRenderedBox';

interface HistoryDetailProps {
  itemId: string;
}

export function HistoryDetail({ itemId }: HistoryDetailProps) {
  const { t } = useTranslation();
  const settings = useSettings();

  // History item data
  const [item, setItem] = useState<HistoryItem | null>(null);

  // UI state (v1.10 - react-markdown rendering)
  const [showRaw, setShowRaw] = useState(true);
  const [renderedContent, setRenderedContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [rawText, setRawText] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');
  const [isStreamComplete, setIsStreamComplete] = useState(false);
  const [hasRenderedOnce, setHasRenderedOnce] = useState(false);

  const renderedBoxRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    loadItem();
  }, [itemId]);

  const loadItem = async () => {
    let historyItem = await db.history.get(itemId);
    if (historyItem) {
      // v1.8 Migration: if turns missing but rawThinking exists, create turns
      if (!historyItem.turns?.length && historyItem.rawThinking) {
        historyItem.turns = [
          {
            id: `turn_user_${Date.now()}`,
            role: 'user',
            raw: historyItem.ocrText,
            createdAt: historyItem.createdAt
          },
          {
            id: `turn_assistant_${Date.now()}`,
            role: 'assistant',
            raw: historyItem.rawThinking,
            rendered: historyItem.renderedAnswer,
            createdAt: historyItem.createdAt
          }
        ];
        await db.history.update(itemId, { turns: historyItem.turns });
      }

      setItem(historyItem);

      // Load the last assistant turn's raw text
      const assistantTurns = historyItem.turns?.filter(t => t.role === 'assistant') || [];
      const lastAssistantTurn = assistantTurns[assistantTurns.length - 1];
      setRawText(lastAssistantTurn?.raw || historyItem.rawThinking);

      // v1.10: Load rendered content if it exists
      if (lastAssistantTurn?.rendered || historyItem.renderedAnswer) {
        const rendered = lastAssistantTurn?.raw || historyItem.rawThinking;
        setRenderedContent(rendered);
        setHasRenderedOnce(true);
        setShowRaw(false);
      }

      setIsStreamComplete(true);
    }
  };

  // v1.10: Auto-scroll after first render
  useEffect(() => {
    if (hasRenderedOnce && renderedBoxRef.current) {
      renderedBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [hasRenderedOnce]);

  // v1.10: New render handler using react-markdown
  const handleRender = async () => {
    if (!rawText || !isStreamComplete) return;

    try {
      // 1) Snapshot current raw thinking
      setRenderedContent(rawText);

      // 2) Auto-collapse the raw pane
      setShowRaw(false);

      // 3) Mark as rendered (triggers scroll)
      setHasRenderedOnce(true);

      // 4) Update in IndexedDB (both backward compat field and turns)
      if (item && item.turns) {
        const updatedTurns = [...item.turns];
        // Find last assistant turn (manual reverse loop for compatibility)
        let lastAssistantIndex = -1;
        for (let i = updatedTurns.length - 1; i >= 0; i--) {
          if (updatedTurns[i].role === 'assistant') {
            lastAssistantIndex = i;
            break;
          }
        }
        if (lastAssistantIndex >= 0) {
          updatedTurns[lastAssistantIndex] = {
            ...updatedTurns[lastAssistantIndex],
            rendered: rawText
          };
        }
        db.history.update(itemId, { renderedAnswer: rawText, turns: updatedTurns });
      } else if (item) {
        db.history.update(itemId, { renderedAnswer: rawText });
      }
    } catch (error) {
      console.error('Render failed:', error);
      alert('Failed to render: ' + String(error));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(rawText);
  };

  const handleInterrupt = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
    }
  };

  const handleAskAgain = async () => {
    if (!item) return;

    // Reset state
    setRawText('');
    setRenderedContent('');
    setIsStreamComplete(false);
    setShowRaw(true);
    setIsStreaming(true);

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    let newResponse = '';

    try {
      await solveProblem({
        problemText: item.ocrText,
        officialSolutionText: '',
        userSteps: '',
        extraInfo: '',
        solvingModelConfig: settings.solving,
        onAnswerChunk: (text) => {
          newResponse += text;
          setRawText(newResponse);
        },
        signal: abortControllerRef.current.signal
      });

      setIsStreamComplete(true);

      // Replace the last assistant turn with new response
      const updatedTurns = [...(item.turns || [])];
      // Find last assistant turn (manual reverse loop for compatibility)
      let lastAssistantIndex = -1;
      for (let i = updatedTurns.length - 1; i >= 0; i--) {
        if (updatedTurns[i].role === 'assistant') {
          lastAssistantIndex = i;
          break;
        }
      }

      if (lastAssistantIndex >= 0) {
        updatedTurns[lastAssistantIndex] = {
          ...updatedTurns[lastAssistantIndex],
          raw: newResponse,
          rendered: undefined,
          createdAt: Date.now()
        };
      }

      // Update history with new answer
      await db.history.update(itemId, {
        turns: updatedTurns,
        rawThinking: newResponse,
        renderedAnswer: '',
        modelUsed: settings.solving.model,
        systemPrompt: settings.solving.systemPrompt
      });

      await loadItem();
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Ask again failed:', error);
        setRawText((prev) => prev + '\n\n[Error: ' + error.message + ']');
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleFollowUp = async () => {
    if (!followUpInput.trim() || !item || isStreaming) return;

    const followUpText = followUpInput;
    setFollowUpInput('');

    // Add user turn to turns array
    const userTurn: Turn = {
      id: `turn_user_${Date.now()}`,
      role: 'user',
      raw: followUpText,
      createdAt: Date.now()
    };

    const updatedTurns = [...(item.turns || []), userTurn];
    await db.history.update(itemId, { turns: updatedTurns });

    // Prepare for streaming assistant response
    setRawText('');
    setRenderedContent('');
    setIsStreamComplete(false);
    setIsStreaming(true);

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    let assistantResponse = '';

    try {
      const combinedPrompt = item.ocrText + '\n\nPrevious conversation:\n' +
        (item.turns || []).map(t => `${t.role}: ${t.raw}`).join('\n\n') +
        '\n\nFollow-up question: ' + followUpText;

      await solveProblem({
        problemText: combinedPrompt,
        officialSolutionText: '',
        userSteps: '',
        extraInfo: '',
        solvingModelConfig: settings.solving,
        onAnswerChunk: (text) => {
          assistantResponse += text;
          setRawText(assistantResponse);
        },
        signal: abortControllerRef.current.signal
      });

      setIsStreamComplete(true);

      // Add assistant turn to turns array
      const assistantTurn: Turn = {
        id: `turn_assistant_${Date.now()}`,
        role: 'assistant',
        raw: assistantResponse,
        createdAt: Date.now()
      };

      const finalTurns = [...updatedTurns, assistantTurn];
      await db.history.update(itemId, {
        turns: finalTurns,
        rawThinking: assistantResponse, // Update backward compat field
        renderedAnswer: '',
        modelUsed: settings.solving.model,
        systemPrompt: settings.solving.systemPrompt
      });

      // Reload item to get updated turns
      await loadItem();
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Follow-up failed:', error);
        setRawText((prev) => prev + '\n\n[Error: ' + error.message + ']');
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  if (!item) {
    return (
      <div className="h-full flex items-center justify-center bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text">
        <p>{t('common.loading')}</p>
      </div>
    );
  }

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
          <h1 className="text-xl font-semibold truncate flex-1 mx-4">{item.title}</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Metadata */}
        <div className="space-y-2 text-sm">
          <p className="text-gray-600 dark:text-gray-400">
            {t('history.createdAt')}: {new Date(item.createdAt).toLocaleString()}
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            {t('history.model')}: {item.modelUsed}
          </p>
        </div>

        {/* OCR Text */}
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{t('history.ocrText')}</h2>
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
            <pre className="text-sm whitespace-pre-wrap text-gray-700 dark:text-gray-300">
              {item.ocrText}
            </pre>
          </div>
        </div>

        {/* System Prompt */}
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{t('settings.systemPrompt')}</h2>
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-800">
            <pre className="text-sm whitespace-pre-wrap text-gray-700 dark:text-gray-300">
              {item.systemPrompt}
            </pre>
          </div>
        </div>

        {/* Thinking (raw) */}
        <div className="border border-gray-300 dark:border-gray-700 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">{t('solve.thinkingRaw')}</h3>
            <button
              onClick={() => setShowRaw((prev) => !prev)}
              className="tap-target p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              aria-label={showRaw ? 'Hide raw thinking' : 'Show raw thinking'}
            >
              <Icon name={showRaw ? 'mdi:eye' : 'mdi:eye-off'} className="w-5 h-5" />
            </button>
          </div>
          <div ref={renderedBoxRef} className="space-y-2">
            {renderedContent && (
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {t('solve.thinking')} (rendered)
              </p>
            )}
            <ThinkingRenderedBox content={renderedContent} />
          </div>
          {showRaw && (
            <pre className="mt-3 text-sm font-mono whitespace-pre-wrap text-gray-700 dark:text-gray-300 overflow-x-auto">
              {rawText}
            </pre>
          )}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <button
            onClick={handleRender}
            disabled={!isStreamComplete || isStreaming}
            className="tap-target py-2 px-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-semibold"
          >
            {t('solve.render')}
          </button>
          <button
            onClick={handleInterrupt}
            disabled={!isStreaming}
            className="tap-target py-2 px-4 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
          >
            {t('solve.interrupt')}
          </button>
          <button
            onClick={handleAskAgain}
            disabled={isStreaming}
            className="tap-target py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
          >
            {t('solve.askAgain')}
          </button>
          <button
            onClick={handleCopy}
            className="tap-target py-2 px-4 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          >
            {t('solve.copy')}
          </button>
        </div>

        {/* Follow-up Input */}
        <div className="space-y-2">
          <h3 className="font-semibold">{t('solve.followUp')}</h3>
          <textarea
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                handleFollowUp();
              }
            }}
            placeholder={t('solve.followUp')}
            disabled={isStreaming}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-[100px] disabled:opacity-50"
          />
          <button
            onClick={handleFollowUp}
            disabled={!followUpInput.trim() || isStreaming}
            className="w-full tap-target py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            {t('solve.followUp')}
          </button>
        </div>
      </div>
    </div>
  );
}
