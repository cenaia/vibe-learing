/**
 * Settings store with Zustand persistence
 * Stores: vision model config, solving model config, theme, locale
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings } from '../types/schema';

interface SettingsStore extends Settings {
  // Vision model setters
  setVisionBaseURL: (baseURL: string) => void;
  setVisionApiKey: (apiKey: string) => void;
  setVisionModel: (model: string) => void;
  setVisionSystemPrompt: (prompt: string) => void;
  resetVisionSystemPrompt: () => void;

  // Solving model setters
  setSolvingBaseURL: (baseURL: string) => void;
  setSolvingApiKey: (apiKey: string) => void;
  setSolvingModel: (model: string) => void;
  setSolvingSystemPrompt: (prompt: string) => void;
  resetSolvingSystemPrompt: () => void;

  // Other setters
  setTheme: (theme: Settings['preferences']['theme']) => void;
  setLocale: (locale: Settings['preferences']['locale']) => void;
  setFastMathMode: (fastMathMode: boolean) => void;
  setExportIncludeAPIKeys: (include: boolean) => void;

  // Utilities
  clearAllApiKeys: () => void;
}

// Default system prompts
export const DEFAULT_VISION_PROMPT = 'You are an OCR assistant. Return only readable text from the image. Preserve math as LaTeX when possible. Do not explain or solve.';
export const DEFAULT_SOLVING_PROMPT = `You are a problem-solving assistant. Use the provided text to solve step by step.
Correct any detected errors in the user's steps or notes.
Format your final answer using standard Markdown, and write all mathematical expressions using LaTeX syntax.
Use $...$ for inline math and $$...$$ for display equations. Do not include backticks around math.
When appropriate, structure the answer with headings, bullet lists, and code fences for clarity.`;

const defaultSettings: Settings = {
  vision: {
    baseURL: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
    systemPrompt: DEFAULT_VISION_PROMPT
  },
  solving: {
    baseURL: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
    systemPrompt: DEFAULT_SOLVING_PROMPT
  },
  preferences: {
    mathjax: {
      delayed: true
    },
    theme: 'dark',
    locale: 'en',
    fastMathMode: false // v1.12: default to MathJax (Jupyter-like)
  },
  exportIncludeAPIKeys: false
};

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,

      // Vision model setters
      setVisionBaseURL: (baseURL) =>
        set((state) => ({
          vision: { ...state.vision, baseURL }
        })),

      setVisionApiKey: (apiKey) =>
        set((state) => ({
          vision: { ...state.vision, apiKey }
        })),

      setVisionModel: (model) =>
        set((state) => ({
          vision: { ...state.vision, model }
        })),

      setVisionSystemPrompt: (systemPrompt) =>
        set((state) => ({
          vision: { ...state.vision, systemPrompt }
        })),

      resetVisionSystemPrompt: () =>
        set((state) => ({
          vision: { ...state.vision, systemPrompt: DEFAULT_VISION_PROMPT }
        })),

      // Solving model setters
      setSolvingBaseURL: (baseURL) =>
        set((state) => ({
          solving: { ...state.solving, baseURL }
        })),

      setSolvingApiKey: (apiKey) =>
        set((state) => ({
          solving: { ...state.solving, apiKey }
        })),

      setSolvingModel: (model) =>
        set((state) => ({
          solving: { ...state.solving, model }
        })),

      setSolvingSystemPrompt: (systemPrompt) =>
        set((state) => ({
          solving: { ...state.solving, systemPrompt }
        })),

      resetSolvingSystemPrompt: () =>
        set((state) => ({
          solving: { ...state.solving, systemPrompt: DEFAULT_SOLVING_PROMPT }
        })),

      // Other setters
      setTheme: (theme) =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            theme
          }
        })),

      setLocale: (locale) =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            locale
          }
        })),

      setFastMathMode: (fastMathMode) =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            fastMathMode
          }
        })),

      setExportIncludeAPIKeys: (include) =>
        set({ exportIncludeAPIKeys: include }),

      clearAllApiKeys: () =>
        set((state) => ({
          vision: { ...state.vision, apiKey: '' },
          solving: { ...state.solving, apiKey: '' }
        }))
    }),
    {
      name: 'vibe-settings',
      version: 3, // Incremented for v1.2 migration
      migrate: (persistedState: any, version: number) => {
        // Migration from v1 (single model) to v2 (two models)
        if (version === 0 || version === 1) {
          const oldState = persistedState as any;
          const newState: Settings = {
            ...defaultSettings,
            vision: {
              baseURL: 'https://api.openai.com/v1',
              apiKey: oldState.apiKey || '',
              model: oldState.model || 'gpt-4o-mini',
              systemPrompt: DEFAULT_VISION_PROMPT
            },
            solving: {
              baseURL: 'https://api.openai.com/v1',
              apiKey: oldState.apiKey || '',
              model: oldState.model || 'gpt-4o-mini',
              systemPrompt: DEFAULT_SOLVING_PROMPT
            },
            preferences: oldState.preferences || defaultSettings.preferences,
            exportIncludeAPIKeys: false
          };
          return newState;
        }
        // Migration from v2 to v3 (add systemPrompt)
        if (version === 2) {
          const oldState = persistedState as any;
          return {
            ...oldState,
            vision: {
              ...oldState.vision,
              systemPrompt: oldState.vision.systemPrompt || DEFAULT_VISION_PROMPT
            },
            solving: {
              ...oldState.solving,
              systemPrompt: oldState.solving.systemPrompt || DEFAULT_SOLVING_PROMPT
            }
          } as Settings;
        }
        return persistedState as Settings;
      }
    }
  )
);
