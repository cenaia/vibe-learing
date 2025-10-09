/**
 * Problem solving via LLM streaming
 * Routes tokens to Thinking and Answer channels
 * Uses Solving Model only (never sends images)
 */

import { chatComplete, ChatMessage, StreamChunk } from './openai';
import { withSingleRetry } from './retry';
import { ModelConfig } from '../types/schema';

export interface SolveOptions {
  problemText: string;
  officialSolutionText?: string;
  userSteps?: string;
  extraInfo?: string;
  solvingModelConfig: ModelConfig; // Solving model config only - NO IMAGES
  onThinkingChunk?: (text: string) => void;
  onAnswerChunk?: (text: string) => void;
  signal?: AbortSignal;
}

/**
 * Solve a problem with streaming
 * Automatically retries once on network/429/5xx errors (unless aborted)
 * Uses the system prompt from the model config
 */
export async function solveProblem(options: SolveOptions): Promise<void> {
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: options.solvingModelConfig.systemPrompt
    }
  ];

  // Build user message with all provided context
  let userContent = `Problem:\n${options.problemText}`;

  if (options.officialSolutionText) {
    userContent += `\n\nOfficial Solution:\n${options.officialSolutionText}`;
  }

  if (options.userSteps) {
    userContent += `\n\nMy Steps:\n${options.userSteps}`;
  }

  if (options.extraInfo) {
    userContent += `\n\nAdditional Info:\n${options.extraInfo}`;
  }

  // IMPORTANT: Never send images to solving model
  // All OCR must be done separately using Vision Model
  messages.push({
    role: 'user',
    content: userContent
  });

  const handleChunk = (chunk: StreamChunk) => {
    if (chunk.thinking) {
      options.onThinkingChunk?.(chunk.thinking);
    }
    if (chunk.answer) {
      options.onAnswerChunk?.(chunk.answer);
    }
  };

  await withSingleRetry(
    async () => {
      await chatComplete(
        {
          modelConfig: options.solvingModelConfig,
          messages,
          stream: true,
          temperature: 0.2, // Reasoning, not OCR
          maxTokens: 4000
        },
        handleChunk,
        options.signal
      );
    },
    (error) => {
      // Don't retry if aborted by user
      if (options.signal?.aborted) return false;
      // Check if error is retriable
      return error.message.includes('network') ||
             error.message.includes('429') ||
             error.message.includes('5');
    }
  );
}
