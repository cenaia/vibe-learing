/**
 * Sessions store for managing active solving state
 * Ephemeral state that coordinates with IndexedDB
 */

import { create } from 'zustand';
import { ulid } from 'ulid';
import type { Session } from '../types/schema';
import { db } from '../lib/storage';

interface SessionsStore {
  // Current active session
  currentSessionId: string | null;

  // Temporary data for prepare/verify flow
  problemImage: File | null;
  problemText: string;
  officialSolutionImage: File | null;
  officialSolutionText: string;
  userSteps: string;
  extraInfo: string;

  // OCR state
  isOcrRunning: boolean;
  ocrCompleted: boolean;

  // Streaming state
  isStreaming: boolean;
  currentThinking: string;
  currentAnswer: string;

  // Actions
  setProblemImage: (file: File | null) => void;
  setProblemText: (text: string) => void;
  setOfficialSolutionImage: (file: File | null) => void;
  setOfficialSolutionText: (text: string) => void;
  setUserSteps: (text: string) => void;
  setExtraInfo: (text: string) => void;
  setIsOcrRunning: (running: boolean) => void;
  setOcrCompleted: (completed: boolean) => void;
  setIsStreaming: (streaming: boolean) => void;
  appendThinking: (text: string) => void;
  appendAnswer: (text: string) => void;
  clearThinking: () => void;
  clearAnswer: () => void;

  // Session management
  createSession: (title: string) => Promise<string>;
  setCurrentSession: (id: string | null) => void;
  clearPrepareData: () => void;

  // Load session
  loadSession: (id: string) => Promise<void>;
}

export const useSessions = create<SessionsStore>((set) => ({
  currentSessionId: null,
  problemImage: null,
  problemText: '',
  officialSolutionImage: null,
  officialSolutionText: '',
  userSteps: '',
  extraInfo: '',
  isOcrRunning: false,
  ocrCompleted: false,
  isStreaming: false,
  currentThinking: '',
  currentAnswer: '',

  setProblemImage: (file) => set({ problemImage: file }),

  setProblemText: (text) => set({ problemText: text }),

  setOfficialSolutionImage: (file) => set({ officialSolutionImage: file }),

  setOfficialSolutionText: (text) => set({ officialSolutionText: text }),

  setUserSteps: (text) => set({ userSteps: text }),

  setExtraInfo: (text) => set({ extraInfo: text }),

  setIsOcrRunning: (running) => set({ isOcrRunning: running }),

  setOcrCompleted: (completed) => set({ ocrCompleted: completed }),

  setIsStreaming: (streaming) => set({ isStreaming: streaming }),

  appendThinking: (text) =>
    set((state) => ({ currentThinking: state.currentThinking + text })),

  appendAnswer: (text) =>
    set((state) => ({ currentAnswer: state.currentAnswer + text })),

  clearThinking: () => set({ currentThinking: '' }),

  clearAnswer: () => set({ currentAnswer: '' }),

  createSession: async (title: string) => {
    const sessionId = ulid();
    const session: Session = {
      id: sessionId,
      createdAt: Date.now(),
      title: title.substring(0, 32),
      messages: [],
      attachments: []
    };

    await db.sessions.add(session);
    set({ currentSessionId: sessionId });
    return sessionId;
  },

  setCurrentSession: (id) => set({ currentSessionId: id }),

  clearPrepareData: () =>
    set({
      problemImage: null,
      problemText: '',
      officialSolutionImage: null,
      officialSolutionText: '',
      userSteps: '',
      extraInfo: '',
      ocrCompleted: false,
      currentThinking: '',
      currentAnswer: ''
    }),

  loadSession: async (id: string) => {
    const session = await db.sessions.get(id);
    if (session) {
      set({ currentSessionId: id });
      // Load latest messages if needed
      const messages = await db.messages
        .where('id')
        .anyOf(session.messages)
        .toArray();

      // Find last assistant message with thinking/answer
      const lastAssistant = messages
        .filter((m) => m.role === 'assistant')
        .sort((a, b) => b.createdAt - a.createdAt)[0];

      if (lastAssistant) {
        set({
          currentThinking: lastAssistant.thinking || '',
          currentAnswer: lastAssistant.content || ''
        });
      }
    }
  }
}));
