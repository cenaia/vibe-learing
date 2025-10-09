/**
 * OpenAI-compatible client
 * Supports chat completions with vision and streaming
 * v1.9: Uses normalizeEndpoint to auto-correct URL typos
 */

import { ModelConfig } from '../types/schema';
import { normalizeEndpoint } from './net';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | Array<{ type: 'text' | 'image_url'; text?: string; image_url?: { url: string } }>;
}

export interface ChatCompletionOptions {
  modelConfig: ModelConfig; // Contains baseURL, apiKey, and model
  messages: ChatMessage[];
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export interface StreamChunk {
  thinking?: string;
  answer?: string;
  done: boolean;
}

/**
 * Chat completion with streaming support
 */
export async function chatComplete(
  options: ChatCompletionOptions,
  onChunk?: (chunk: StreamChunk) => void,
  signal?: AbortSignal
): Promise<string> {
  const {
    modelConfig,
    messages,
    stream = false,
    temperature = 0.7,
    maxTokens = 4000
  } = options;

  // v1.9: Normalize endpoint to auto-correct typos (ttps://, missing scheme, etc.)
  const url = normalizeEndpoint(modelConfig.baseURL || 'https://api.openai.com/v1', '/chat/completions');

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${modelConfig.apiKey}`
      },
      body: JSON.stringify({
        model: modelConfig.model,
        messages,
        stream,
        temperature,
        max_tokens: maxTokens
      }),
      signal
    });
  } catch (err: any) {
    // Make fetch errors actionable
    const msg = String(err?.message || err);
    if (msg.includes('Failed to fetch')) {
      throw new Error(`Network error calling ${url}. Check endpoint (must be https), DNS/CORS, or ad-blockers. Original: ${msg}`);
    }
    throw err;
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: response.statusText } }));
    throw new Error(error.error?.message || `HTTP ${response.status}`);
  }

  if (stream) {
    return handleStream(response, onChunk);
  } else {
    const data = await response.json();
    return data.choices[0].message.content;
  }
}

/**
 * Handle streaming response
 */
async function handleStream(
  response: Response,
  onChunk?: (chunk: StreamChunk) => void
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let fullAnswer = '';

  const extractText = (value: unknown): string => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) {
      return value.map((item) => extractText(item)).join('');
    }
    if (typeof value === 'object') {
      const item = value as Record<string, unknown>;
      if (typeof item.text === 'string') return item.text;
      if (typeof item.content === 'string') return item.content;
      if (Array.isArray(item.content)) return item.content.map((child) => extractText(child)).join('');
    }
    return '';
  };
  const collectUniqueText = (...inputs: unknown[]): string => {
    const seen = new Set<string>();
    const parts: string[] = [];
    for (const input of inputs) {
      const text = extractText(input);
      if (text && !seen.has(text)) {
        seen.add(text);
        parts.push(text);
      }
    }
    return parts.join('');
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter((line) => line.trim() !== '');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);

          if (data === '[DONE]') {
            onChunk?.({ done: true });
            return fullAnswer;
          }

          try {
            const parsed = JSON.parse(data);

            // Collect ALL textual deltas the provider emits (v1.5)
            // This ensures we capture reasoning/thinking from providers that support it
            const choice = parsed.choices?.[0];
            const delta = choice?.delta ?? {};
            const providerDelta = (parsed as any).delta ?? {};

            const answerText = collectUniqueText(
              (delta as any).content,
              (delta as any).response_text,
              (delta as any).output_text
            );

            const thinkingText = collectUniqueText(
              (delta as any).thinking,
              (delta as any).reasoning_content,
              (delta as any).inner_thoughts,
              (providerDelta as any).thinking,
              (providerDelta as any).reasoning_content,
              (providerDelta as any).inner_thoughts,
              choice?.reasoning?.content
            );

            const payload: StreamChunk = { done: false };

            if (thinkingText) {
              payload.thinking = thinkingText;
            }
            if (answerText) {
              payload.answer = answerText;
              fullAnswer += answerText;
            }

            if (payload.thinking || payload.answer) {
              onChunk?.(payload);
            }
          } catch (e) {
            console.warn('Failed to parse SSE chunk:', e);
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return fullAnswer;
}

/**
 * Vision OCR call - uses Vision Model config only
 */
export async function visionOCR(options: {
  modelConfig: ModelConfig;
  imageDataURL: string;
}): Promise<string> {
  const {
    modelConfig,
    imageDataURL
  } = options;

  // Use the system prompt from model config
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: modelConfig.systemPrompt
    },
    {
      role: 'user',
      content: [
        {
          type: 'image_url',
          image_url: {
            url: imageDataURL
          }
        },
        {
          type: 'text',
          text: 'Extract all text from this image, preserving math as LaTeX.'
        }
      ]
    }
  ];

  return chatComplete({
    modelConfig,
    messages,
    stream: false,
    temperature: 0 // Deterministic OCR
  });
}
