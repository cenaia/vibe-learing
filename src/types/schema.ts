/**
 * Core data model for Vibe Learning
 * Based on specification from dolistv1.md
 */

export interface Session {
  id: string; // ulid
  createdAt: number;
  title: string; // first 32 chars of problem text or user-provided
  messages: string[]; // message IDs
  attachments: string[]; // attachment IDs
}

export interface Message {
  id: string;
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string; // markdown; may include $$...$$
  thinking?: string; // token-streamed; shown in Thinking pane
  createdAt: number;
}

export interface Attachment {
  id: string;
  kind: 'problem' | 'officialSolution';
  mime: string;
  name: string;
  dataURL: string; // original image data URL; HEIC/JPEG/PNG/WEBP
  width?: number;
  height?: number;
}

export interface ModelConfig {
  baseURL: string; // e.g. "https://api.openai.com/v1"
  apiKey: string; // stored locally only
  model: string; // single model name per section
  systemPrompt: string; // user-editable system prompt
}

export interface Settings {
  vision: ModelConfig; // for OCR/image-to-text only
  solving: ModelConfig; // for reasoning and chat
  preferences: {
    mathjax: {
      delayed: boolean;
    };
    theme: 'light' | 'dark' | 'system';
    locale: 'en' | 'zh';
    fastMathMode: boolean; // v1.12: KaTeX fast mode (default false = MathJax)
  };
  exportIncludeAPIKeys: boolean; // whether to include API keys in export
}

/**
 * Export JSON v1 Schema
 */
export interface ExportData {
  v: 1;
  exportedAt: string; // ISO8601
  settings: Partial<Settings>; // excludes apiKey by default
  sessions: Session[];
  messages: Message[];
  attachments: Attachment[];
}

/**
 * Export options for user control
 */
export interface ExportOptions {
  scope: 'conversations' | 'settings' | 'everything';
  includeApiKey: boolean;
}

/**
 * Import options for merge or replace
 */
export interface ImportOptions {
  mode: 'merge' | 'replace';
}

/**
 * Turn represents a single message in a conversation
 */
export interface Turn {
  id: string;
  role: 'user' | 'assistant';
  raw: string; // full verbatim text (stream-joined for assistant)
  rendered?: string; // optional cached HTML (KaTeX+Markdown result)
  createdAt: number;
}

/**
 * v1.8 - History Item with full conversation support
 */
export interface HistoryItem {
  id: string;
  createdAt: number;
  title: string; // from problemTitle input
  ocrText: string; // combined OCR text (problem + optional official solution + user steps + extra info)
  renderedAnswer: string; // HTML after KaTeX rendering (backward compat)
  rawThinking: string; // verbatim raw text from stream (backward compat)
  modelUsed: string; // solving model name
  systemPrompt: string; // solving model system prompt used
  turns?: Turn[]; // v1.8: full conversation (first reply + all follow-ups)
}
