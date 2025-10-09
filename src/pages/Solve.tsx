/**
 * Solve page (v1.2 - Merged Prepare + Verify + Solve)
 * Single scrollable page with all sections:
 * 1. Problem (with image OCR)
 * 2. Official Solution (optional, with image OCR)
 * 3. Your Steps (optional, with image OCR)
 * 4. Additional Info (optional, with image OCR)
 * 5. Start Solving button
 * 6. Streaming answer panel
 */

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { goBack, navigate } from '../app/router';
import { Icon } from '../components/Icon';
import { FilePicker } from '../components/FilePicker';
import { ImagePreview } from '../components/ImagePreview';
import { useSettings } from '../state/useSettings';
import { runOCR } from '../lib/ocr';
import { solveProblem } from '../lib/solve';
import { db } from '../lib/storage';
import { HistoryItem, Turn } from '../types/schema';
import ThinkingRenderedBox from '../components/ThinkingRenderedBox';

export function Solve() {
  const { t } = useTranslation();
  const settings = useSettings();
  const abortControllerRef = useRef<AbortController | null>(null);

  // Problem title (for history)
  const [problemTitle, setProblemTitle] = useState('');

  // Problem section
  const [problemImage, setProblemImage] = useState<File | null>(null);
  const [problemText, setProblemText] = useState('');
  const [problemOcrRunning, setProblemOcrRunning] = useState(false);
  const [problemOcrDone, setProblemOcrDone] = useState(false);

  // Official Solution section (optional)
  const [solutionImage, setSolutionImage] = useState<File | null>(null);
  const [solutionText, setSolutionText] = useState('');
  const [solutionOcrRunning, setSolutionOcrRunning] = useState(false);

  // Your Steps section (optional)
  const [stepsImage, setStepsImage] = useState<File | null>(null);
  const [stepsText, setStepsText] = useState('');
  const [stepsOcrRunning, setStepsOcrRunning] = useState(false);

  // Additional Info section (optional)
  const [extraImage, setExtraImage] = useState<File | null>(null);
  const [extraText, setExtraText] = useState('');
  const [extraOcrRunning, setExtraOcrRunning] = useState(false);

  // Solving state (v1.10 - react-markdown rendering)
  const [rawText, setRawText] = useState('');
  const [isStreamComplete, setIsStreamComplete] = useState(false);
  const [renderedContent, setRenderedContent] = useState(''); // v1.10: snapshot for rendering
  const [showRaw, setShowRaw] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [followUpInput, setFollowUpInput] = useState('');
  const [currentHistoryId, setCurrentHistoryId] = useState<string | null>(null);
  const [hasRenderedOnce, setHasRenderedOnce] = useState(false);
  const renderedBoxRef = useRef<HTMLDivElement>(null);

  // OCR handlers
  const handleProblemPaste = () => {
    navigator.clipboard.readText().then((text) => {
      setProblemText(text);
    });
  };

  const handleProblemClear = () => {
    setProblemImage(null);
    setProblemText('');
    setProblemOcrDone(false);
  };

  const handleProblemRecognize = async () => {
    if (!problemImage) return;

    setProblemOcrRunning(true);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageDataURL = e.target?.result as string;

        try {
          const extractedText = await runOCR({
            imageDataURL,
            visionModelConfig: settings.vision
          });

          setProblemText(extractedText);
          setProblemOcrDone(true);
        } catch (error) {
          console.error('OCR failed:', error);
          alert(t('common.error') + ': ' + (error as Error).message);
        } finally {
          setProblemOcrRunning(false);
        }
      };
      reader.readAsDataURL(problemImage);
    } catch (error) {
      setProblemOcrRunning(false);
    }
  };

  // Similar handlers for solution
  const handleSolutionPaste = () => {
    navigator.clipboard.readText().then((text) => setSolutionText(text));
  };

  const handleSolutionClear = () => {
    setSolutionImage(null);
    setSolutionText('');
  };

  const handleSolutionRecognize = async () => {
    if (!solutionImage) return;
    setSolutionOcrRunning(true);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageDataURL = e.target?.result as string;
        try {
          const extractedText = await runOCR({
            imageDataURL,
            visionModelConfig: settings.vision
          });
          setSolutionText(extractedText);
        } catch (error) {
          console.error('OCR failed:', error);
          alert(t('common.error') + ': ' + (error as Error).message);
        } finally {
          setSolutionOcrRunning(false);
        }
      };
      reader.readAsDataURL(solutionImage);
    } catch (error) {
      setSolutionOcrRunning(false);
    }
  };

  // Similar handlers for steps
  const handleStepsPaste = () => {
    navigator.clipboard.readText().then((text) => setStepsText(text));
  };

  const handleStepsClear = () => {
    setStepsImage(null);
    setStepsText('');
  };

  const handleStepsRecognize = async () => {
    if (!stepsImage) return;
    setStepsOcrRunning(true);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageDataURL = e.target?.result as string;
        try {
          const extractedText = await runOCR({
            imageDataURL,
            visionModelConfig: settings.vision
          });
          setStepsText(extractedText);
        } catch (error) {
          console.error('OCR failed:', error);
          alert(t('common.error') + ': ' + (error as Error).message);
        } finally {
          setStepsOcrRunning(false);
        }
      };
      reader.readAsDataURL(stepsImage);
    } catch (error) {
      setStepsOcrRunning(false);
    }
  };

  // Similar handlers for extra info
  const handleExtraPaste = () => {
    navigator.clipboard.readText().then((text) => setExtraText(text));
  };

  const handleExtraClear = () => {
    setExtraImage(null);
    setExtraText('');
  };

  const handleExtraRecognize = async () => {
    if (!extraImage) return;
    setExtraOcrRunning(true);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageDataURL = e.target?.result as string;
        try {
          const extractedText = await runOCR({
            imageDataURL,
            visionModelConfig: settings.vision
          });
          setExtraText(extractedText);
        } catch (error) {
          console.error('OCR failed:', error);
          alert(t('common.error') + ': ' + (error as Error).message);
        } finally {
          setExtraOcrRunning(false);
        }
      };
      reader.readAsDataURL(extraImage);
    } catch (error) {
      setExtraOcrRunning(false);
    }
  };

  // Start Solving
  const handleStartSolving = async () => {
    setRawText('');
    setRenderedContent('');
    setIsStreamComplete(false);
    setIsStreaming(true);
    setShowRaw(true);

    // Generate new history ID
    const historyId = `history_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    setCurrentHistoryId(historyId);

    abortControllerRef.current = new AbortController();

    try {
      await solveProblem({
        problemText,
        officialSolutionText: solutionText,
        userSteps: stepsText,
        extraInfo: extraText,
        solvingModelConfig: settings.solving,
        onThinkingChunk: (text) => setRawText((prev) => prev + text),
        onAnswerChunk: (text) => setRawText((prev) => prev + text),
        signal: abortControllerRef.current.signal
      });

      setIsStreamComplete(true);

      // Save to history after stream completes (v1.8 - with turns)
      const combinedOcrText = [
        problemText && `Problem:\n${problemText}`,
        solutionText && `Official Solution:\n${solutionText}`,
        stepsText && `User Steps:\n${stepsText}`,
        extraText && `Additional Info:\n${extraText}`
      ]
        .filter(Boolean)
        .join('\n\n');

      // Create initial turns array
      const turns: Turn[] = [
        {
          id: `turn_user_${Date.now()}`,
          role: 'user',
          raw: combinedOcrText,
          createdAt: Date.now()
        },
        {
          id: `turn_assistant_${Date.now()}`,
          role: 'assistant',
          raw: rawText,
          createdAt: Date.now()
        }
      ];

      const historyItem: HistoryItem = {
        id: historyId,
        createdAt: Date.now(),
        title: problemTitle || problemText.substring(0, 50) || 'Untitled',
        ocrText: combinedOcrText,
        renderedAnswer: '', // Will be filled when user renders
        rawThinking: rawText, // Backward compat
        modelUsed: settings.solving.model,
        systemPrompt: settings.solving.systemPrompt,
        turns // v1.8: full conversation
      };

      await db.history.add(historyItem);
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error('Solving failed:', error);
        setRawText((prev) => prev + '\n\n[Error: ' + (error as Error).message + ']');
      }
      setIsStreamComplete(true);
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  };

  const handleInterrupt = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
    }
  };

  const handleAskAgain = () => {
    handleStartSolving();
  };

  const handleCopy = () => {
    const textToCopy = rawText;
    navigator.clipboard.writeText(textToCopy);
  };

  // v1.10: Auto-scroll to rendered box after first render
  useEffect(() => {
    if (hasRenderedOnce && renderedBoxRef.current) {
      renderedBoxRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [hasRenderedOnce]);

  // v1.10: New render handler using react-markdown
  const handleRender = async () => {
    if (!isStreamComplete) return;

    try {
      // 1) Snapshot current raw thinking
      setRenderedContent(rawText);

      // 2) Auto-collapse the raw pane
      setShowRaw(false);

      // 3) Mark as rendered (triggers scroll)
      setHasRenderedOnce(true);

      // 4) Save to history
      if (currentHistoryId) {
        db.history.update(currentHistoryId, {
          renderedAnswer: rawText // Store raw text for backward compat
        });
      }
    } catch (error) {
      console.error('Render failed:', error);
      alert('Failed to render: ' + String(error));
    }
  };

  const handleFollowUp = () => {
    if (!followUpInput.trim()) return;
    // TODO: Implement follow-up chat functionality
    setFollowUpInput('');
  };

  const canStartSolving = problemOcrDone || problemText.length > 0;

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
          <h1 className="text-xl font-semibold">{t('solve.title')}</h1>
          <button
            onClick={() => navigate('history')}
            className="tap-target p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <Icon name="mdi:history" className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Problem Section */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('solve.problem')}</h2>

          {/* Title/ID Input for History */}
          <div className="space-y-2">
            <label className="block text-sm font-medium">{t('solve.problemTitle')}</label>
            <input
              type="text"
              value={problemTitle}
              onChange={(e) => setProblemTitle(e.target.value)}
              placeholder={t('solve.problemTitle')}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {problemImage ? (
            <ImagePreview
              file={problemImage}
              onRemove={() => setProblemImage(null)}
            />
          ) : (
            <FilePicker
              onFileSelect={(file) => setProblemImage(file)}
            />
          )}

          <textarea
            value={problemText}
            onChange={(e) => setProblemText(e.target.value)}
            placeholder={t('solve.problem')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          />

          <div className="flex gap-2">
            <button
              onClick={handleProblemPaste}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.paste')}
            </button>
            <button
              onClick={handleProblemClear}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.clear')}
            </button>
            <button
              onClick={handleProblemRecognize}
              disabled={!problemImage || problemOcrRunning}
              className="flex-1 tap-target py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white rounded-lg transition-colors"
            >
              {problemOcrRunning ? t('status.ocrRunning') : t('prepare.recognize')}
            </button>
          </div>
        </div>

        {/* Official Solution Section (Optional) */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('solve.officialSolution')}</h2>

          {solutionImage ? (
            <ImagePreview
              file={solutionImage}
              onRemove={() => setSolutionImage(null)}
            />
          ) : (
            <FilePicker
              onFileSelect={(file) => setSolutionImage(file)}
            />
          )}

          <textarea
            value={solutionText}
            onChange={(e) => setSolutionText(e.target.value)}
            placeholder={t('solve.officialSolution')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          />

          <div className="flex gap-2">
            <button
              onClick={handleSolutionPaste}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.paste')}
            </button>
            <button
              onClick={handleSolutionClear}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.clear')}
            </button>
            <button
              onClick={handleSolutionRecognize}
              disabled={!solutionImage || solutionOcrRunning}
              className="flex-1 tap-target py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white rounded-lg transition-colors"
            >
              {solutionOcrRunning ? t('status.ocrRunning') : t('prepare.recognize')}
            </button>
          </div>
        </div>

        {/* Your Steps Section (Optional) */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('solve.userSteps')}</h2>

          {stepsImage ? (
            <ImagePreview
              file={stepsImage}
              onRemove={() => setStepsImage(null)}
            />
          ) : (
            <FilePicker
              onFileSelect={(file) => setStepsImage(file)}
            />
          )}

          <textarea
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            placeholder={t('solve.userSteps')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          />

          <div className="flex gap-2">
            <button
              onClick={handleStepsPaste}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.paste')}
            </button>
            <button
              onClick={handleStepsClear}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.clear')}
            </button>
            <button
              onClick={handleStepsRecognize}
              disabled={!stepsImage || stepsOcrRunning}
              className="flex-1 tap-target py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white rounded-lg transition-colors"
            >
              {stepsOcrRunning ? t('status.ocrRunning') : t('prepare.recognize')}
            </button>
          </div>
        </div>

        {/* Additional Info Section (Optional) */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('solve.extraInfo')}</h2>

          {extraImage ? (
            <ImagePreview
              file={extraImage}
              onRemove={() => setExtraImage(null)}
            />
          ) : (
            <FilePicker
              onFileSelect={(file) => setExtraImage(file)}
            />
          )}

          <textarea
            value={extraText}
            onChange={(e) => setExtraText(e.target.value)}
            placeholder={t('solve.extraInfo')}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          />

          <div className="flex gap-2">
            <button
              onClick={handleExtraPaste}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.paste')}
            </button>
            <button
              onClick={handleExtraClear}
              className="flex-1 tap-target py-2 px-4 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {t('prepare.clear')}
            </button>
            <button
              onClick={handleExtraRecognize}
              disabled={!extraImage || extraOcrRunning}
              className="flex-1 tap-target py-2 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 dark:disabled:bg-gray-600 text-white rounded-lg transition-colors"
            >
              {extraOcrRunning ? t('status.ocrRunning') : t('prepare.recognize')}
            </button>
          </div>
        </div>

        {/* Warning if can't start solving */}
        {!canStartSolving && (
          <p className="text-center text-sm text-orange-600 dark:text-orange-400">
            {t('status.needOCR')}
          </p>
        )}

        {/* Start Solving Button */}
        <button
          onClick={handleStartSolving}
          disabled={!canStartSolving || isStreaming}
          className="w-full tap-target py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-lg font-semibold"
        >
          {t('solve.startSolving')}
        </button>

        {/* Answer Section (shown after solving starts) */}
        {(rawText || isStreaming) && (
          <>
            {/* Thinking (raw) Panel */}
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
                <pre className="mt-3 text-sm font-mono whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                  {rawText || (isStreaming ? 'Streaming...' : '')}
                </pre>
              )}
            </div>

            {/* Controls */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              <button
                onClick={handleRender}
                disabled={!isStreamComplete}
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
          </>
        )}
      </div>

      {/* Footer: Follow-up input (shown after answer) */}
      {rawText && (
        <div className="sticky bottom-0 bg-light-bg dark:bg-dark-bg border-t border-light-border dark:border-dark-border p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={followUpInput}
              onChange={(e) => setFollowUpInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFollowUp()}
              placeholder={t('solve.followUp')}
              disabled={isStreaming}
              className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleFollowUp}
              disabled={!followUpInput.trim() || isStreaming}
              className="tap-target px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
            >
              <Icon name="mdi:send" className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
