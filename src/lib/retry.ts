/**
 * Retry-once policy for streaming requests
 * Automatically retry network/429/5xx errors exactly once
 */

export interface RetryOptions {
  maxRetries?: number;
  isRetriable?: (error: Error) => boolean;
}

/**
 * Check if error is retriable (network, 429, 5xx)
 */
export function isRetriableError(error: Error): boolean {
  const message = error.message.toLowerCase();

  // Network errors
  if (
    message.includes('fetch') ||
    message.includes('network') ||
    message.includes('timeout') ||
    message.includes('aborted')
  ) {
    return true;
  }

  // HTTP status errors
  if (message.includes('http 429') || message.includes('http 5')) {
    return true;
  }

  return false;
}

/**
 * Wrap a promise factory with retry-once logic
 */
export async function withSingleRetry<T>(
  promiseFactory: () => Promise<T>,
  isRetriable: (error: Error) => boolean = isRetriableError,
  onRetry?: () => void
): Promise<T> {
  try {
    return await promiseFactory();
  } catch (error) {
    const err = error as Error;

    // Check if retriable and not manually aborted
    if (isRetriable(err) && !err.message.includes('aborted')) {
      console.log('Retrying request once due to:', err.message);
      onRetry?.();

      // Retry exactly once
      return await promiseFactory();
    }

    // Not retriable or already retried - throw
    throw error;
  }
}
