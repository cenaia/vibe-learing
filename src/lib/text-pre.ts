/**
 * v1.15: Jupyter-style math preprocessing for Markdown streams
 * - Normalize newlines
 * - Unescape math delimiters left double-escaped by OCR/LLMs
 * - Keep $$ block spacing consistent for remark-math
 * - Auto-wrap bare TeX with $begin/$end markers for MathJax
 */
export function normalizeForMath(src: string): string {
  return (src ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/\$begin:math:text\$/gi, '\\(')
    .replace(/\$end:math:text\$/gi, '\\)')
    .replace(/\$begin:math:display\$/gi, '\\[')
    .replace(/\$end:math:display\$/gi, '\\]')
    .replace(/\\\$begin:math:text\$/gi, '\\(')
    .replace(/\\\$end:math:text\$/gi, '\\)')
    .replace(/\\\$begin:math:display\$/gi, '\\[')
    .replace(/\\\$end:math:display\$/gi, '\\]')
    .replace(/\\{2}\(/g, '\\(')
    .replace(/\\{2}\)/g, '\\)')
    .replace(/\\{2}\[/g, '\\[')
    .replace(/\\{2}\]/g, '\\]')
    .replace(/(^|[^\\])\\\(/g, '$1\\(')
    .replace(/(^|[^\\])\\\)/g, '$1\\)')
    .replace(/(^|[^\\])\\\[/g, '$1\\[')
    .replace(/(^|[^\\])\\\]/g, '$1\\]')
    .replace(/\n?\s*\$\$\s*\n/g, '\n$$\n');
}

const TEX_TOKEN =
  /\\(frac|sqrt|int|sum|prod|lim|text|sin|cos|tan|left|right|cdot|times|pi|propto|partial|nabla|gamma|Gamma|Delta|Theta|Phi|Psi|hbar)/i;
const POWER_OR_SUB = /[\^_]/;

function looksLikeTeX(input: string): boolean {
  return TEX_TOKEN.test(input) || POWER_OR_SUB.test(input);
}

function hasExistingDelimiters(fragment: string): boolean {
  return /\\\(|\\\[|\$\$/.test(
    fragment
  );
}

function wrapInlineTeX(line: string): string {
  if (
    !line ||
    line.includes('$$') ||
    line.includes('\\(') ||
    line.includes('\\)') ||
    line.includes('\\[') ||
    line.includes('\\]') ||
    /\$(?!\$)[^$]{1,200}\$(?!\$)/.test(line) ||
    line.includes('$begin:math:text$') ||
    line.includes('$begin:math:display$')
  ) {
    return line;
  }

  return line.replace(/\(([^()\n]{1,200})\)/g, (match, inner, offset, original) => {
    const startIndex = offset;
    const beforeChar = startIndex > 0 ? original[startIndex - 1] : '';

    if (beforeChar === '\\' || beforeChar === '$') {
      return match;
    }

    const cleaned = inner.trim();
    if (!cleaned || hasExistingDelimiters(cleaned) || cleaned.includes('$begin:math:')) {
      return match;
    }

    if (!looksLikeTeX(cleaned)) {
      return match;
    }

    return `\\(${cleaned}\\)`;
  });
}

function wrapDisplayTeX(line: string): string {
  const trimmed = line.trim();

  if (
    !trimmed ||
    hasExistingDelimiters(trimmed) ||
    trimmed.includes('$$') ||
    trimmed.includes('$begin:math:display$')
  ) {
    return line;
  }

  const leadingWhitespaceMatch = line.match(/^\s*/);
  const leadingWhitespace = leadingWhitespaceMatch ? leadingWhitespaceMatch[0] : '';

  let rest = line.slice(leadingWhitespace.length);
  let prefix = '';

  const prefixMatch = rest.match(/^([-*]\s+|\d+[.)]\s+)/);
  if (prefixMatch) {
    prefix = prefixMatch[1];
    rest = rest.slice(prefix.length);
  }

  const restTrimmed = rest.trim();
  if (!restTrimmed) {
    return line;
  }

  let content = restTrimmed;

  const parenMatch = restTrimmed.match(/^\(\s*([^\n]+?)\s*\)$/);
  if (parenMatch) {
    content = parenMatch[1].trim();
  } else if (/[：:。；;，,]/.test(restTrimmed)) {
    return line;
  }

  if (!content || hasExistingDelimiters(content) || content.includes('$$')) {
    return line;
  }

  if (!looksLikeTeX(content)) {
    return line;
  }

  return `${leadingWhitespace}${prefix}\\[${content}\\]`;
}

/**
 * Detect bare TeX fragments and wrap them with math delimiters.
 * Skips code fences to avoid altering code examples.
 */
export function autoWrapBareTeX(src: string): string {
  if (!src) return src;

  const segments = src.split(/(```[\s\S]*?```)/g);

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    if (/^```/.test(segment)) continue;

    let processed = segment.replace(/（/g, '(').replace(/）/g, ')');

    processed = processed
      .split('\n')
      .map((line) => wrapDisplayTeX(line))
      .map((line) => wrapInlineTeX(line))
      .join('\n');

    segments[i] = processed;
  }

  return segments.join('');
}
