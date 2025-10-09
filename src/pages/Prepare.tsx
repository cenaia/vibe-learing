/**
 * Prepare page ("资料准备")
 * Two panels: Problem and Official Solution (optional)
 * Each with image picker, textarea, Paste/Clear/Recognize buttons
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { goBack, navigate } from '../app/router';
import { Icon } from '../components/Icon';
import { FilePicker } from '../components/FilePicker';
import { ImagePreview } from '../components/ImagePreview';
import { useSessions } from '../state/useSessions';
import { useSettings } from '../state/useSettings';
import { runOCR } from '../lib/ocr';

export function Prepare() {
  const { t } = useTranslation();
  const settings = useSettings();
  const sessions = useSessions();

  const [problemImage, setProblemImage] = useState<File | null>(sessions.problemImage);
  const [problemText, setProblemText] = useState(sessions.problemText);
  const [problemOcrRunning, setProblemOcrRunning] = useState(false);

  const [solutionImage, setSolutionImage] = useState<File | null>(sessions.officialSolutionImage);
  const [solutionText, setSolutionText] = useState(sessions.officialSolutionText);
  const [solutionOcrRunning, setSolutionOcrRunning] = useState(false);

  const handleProblemPaste = () => {
    navigator.clipboard.readText().then((text) => {
      setProblemText(text);
      sessions.setProblemText(text);
    });
  };

  const handleProblemClear = () => {
    setProblemImage(null);
    setProblemText('');
    sessions.setProblemImage(null);
    sessions.setProblemText('');
  };

  const handleProblemRecognize = async () => {
    if (!problemImage) return;

    setProblemOcrRunning(true);
    sessions.setIsOcrRunning(true);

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
          sessions.setProblemText(extractedText);
          sessions.setOcrCompleted(true);
        } catch (error) {
          console.error('OCR failed:', error);
          alert(t('common.error') + ': ' + (error as Error).message);
        } finally {
          setProblemOcrRunning(false);
          sessions.setIsOcrRunning(false);
        }
      };
      reader.readAsDataURL(problemImage);
    } catch (error) {
      setProblemOcrRunning(false);
      sessions.setIsOcrRunning(false);
    }
  };

  const handleSolutionPaste = () => {
    navigator.clipboard.readText().then((text) => {
      setSolutionText(text);
      sessions.setOfficialSolutionText(text);
    });
  };

  const handleSolutionClear = () => {
    setSolutionImage(null);
    setSolutionText('');
    sessions.setOfficialSolutionImage(null);
    sessions.setOfficialSolutionText('');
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
          sessions.setOfficialSolutionText(extractedText);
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

  const handleNext = () => {
    sessions.setProblemImage(problemImage);
    sessions.setProblemText(problemText);
    sessions.setOfficialSolutionImage(solutionImage);
    sessions.setOfficialSolutionText(solutionText);
    navigate('verify');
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
          <h1 className="text-xl font-semibold">{t('prepare.title')}</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Problem Panel */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('prepare.problem')}</h2>

          {problemImage ? (
            <ImagePreview
              file={problemImage}
              onRemove={() => setProblemImage(null)}
            />
          ) : (
            <FilePicker
              onFileSelect={(file) => {
                setProblemImage(file);
                sessions.setProblemImage(file);
              }}
            />
          )}

          <textarea
            value={problemText}
            onChange={(e) => {
              setProblemText(e.target.value);
              sessions.setProblemText(e.target.value);
            }}
            placeholder={t('prepare.problem')}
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

        {/* Official Solution Panel */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t('prepare.officialSolution')}</h2>

          {solutionImage ? (
            <ImagePreview
              file={solutionImage}
              onRemove={() => setSolutionImage(null)}
            />
          ) : (
            <FilePicker
              onFileSelect={(file) => {
                setSolutionImage(file);
                sessions.setOfficialSolutionImage(file);
              }}
            />
          )}

          <textarea
            value={solutionText}
            onChange={(e) => {
              setSolutionText(e.target.value);
              sessions.setOfficialSolutionText(e.target.value);
            }}
            placeholder={t('prepare.officialSolution')}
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

        {/* Next Button */}
        <button
          onClick={handleNext}
          className="w-full tap-target py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          {t('prepare.next')}
        </button>
      </div>
    </div>
  );
}
