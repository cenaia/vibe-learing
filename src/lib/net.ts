/**
 * Network utilities for endpoint normalization and validation
 * v1.9: Auto-correct common URL mistakes (ttps://, missing scheme, etc.)
 */

/**
 * Normalize and validate API endpoint URL
 * @param baseUrl - User-provided base URL (may have typos)
 * @param path - API path to append (e.g., "/v1/chat/completions")
 * @returns Normalized full URL
 * @throws Error if insecure http:// is used on https:// page
 */
export function normalizeEndpoint(baseUrl: string, path: string): string {
  let url = (baseUrl || '').trim();

  // Auto-correct common mistakes
  if (/^ttps:\/\//i.test(url)) {
    url = 'h' + url; // ttps -> https
  }
  if (/^\/\//.test(url)) {
    url = 'https:' + url; // //api... -> https://api...
  }
  if (!/^[a-z]+:\/\//i.test(url)) {
    url = 'https://' + url; // missing scheme -> https://
  }

  // Disallow insecure http on https page
  if (/^http:\/\//i.test(url) && typeof window !== 'undefined' && window.location.protocol === 'https:') {
    throw new Error('Insecure API endpoint (http) is blocked by the browser. Use https://');
  }

  // Remove duplicate slashes when joining
  const left = url.replace(/\/+$/, '');
  const right = path.replace(/^\/+/, '');
  return `${left}/${right}`;
}

/**
 * Sanitize endpoint input from user (for Settings UI)
 * @param raw - Raw user input
 * @returns Object with normalized value and optional error message
 */
export function sanitizeEndpointInput(raw: string): { value: string; error?: string } {
  try {
    const normalized = normalizeEndpoint(raw, '/');
    return { value: normalized.replace(/\/+$/, '') }; // store without trailing slash
  } catch (e: any) {
    return { value: raw, error: e.message };
  }
}
