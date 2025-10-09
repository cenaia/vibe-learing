/**
 * OCR via LLM vision
 * Extract text from images using Vision Model only
 */

import { visionOCR } from './openai';
import { withSingleRetry } from './retry';
import { ModelConfig } from '../types/schema';

export interface OCROptions {
  imageDataURL: string;
  visionModelConfig: ModelConfig; // Vision model config only
}

/**
 * Run OCR on an image using Vision Model
 * Automatically retries once on network/429/5xx errors
 * Uses the system prompt from the model config
 */
export async function runOCR(options: OCROptions): Promise<string> {
  return withSingleRetry(async () => {
    return await visionOCR({
      modelConfig: options.visionModelConfig,
      imageDataURL: options.imageDataURL
    });
  });
}
