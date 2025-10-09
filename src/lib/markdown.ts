/**
 * Markdown + KaTeX rendering (v1.8)
 * KaTeX is CSP-compliant (no eval) unlike MathJax
 */

import MarkdownIt from 'markdown-it';
import mila from 'markdown-it-link-attributes';
import mk from 'markdown-it-katex';
import 'katex/dist/katex.min.css';

// Initialize markdown-it with KaTeX plugin
export const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  typographer: true
})
  .use(mila, { attrs: { target: '_blank', rel: 'noopener' } })
  .use(mk, { throwOnError: false, strict: false });

/**
 * Render raw text (Markdown + LaTeX) to HTML with KaTeX
 *
 * KaTeX transforms $...$/$$...$$ directly during markdown rendering,
 * no post-processing needed. CSP-safe.
 *
 * @param container - DOM element to render into
 * @param rawText - Raw text from LLM (Markdown + LaTeX)
 */
export function renderMarkdown(container: HTMLElement, rawText: string): void {
  try {
    // Markdown-it with KaTeX plugin handles everything in one pass
    container.innerHTML = md.render(rawText);
  } catch (error) {
    console.error('Markdown + KaTeX render error:', error);
    throw error;
  }
}

/**
 * Clear rendered content
 */
export function clearRendered(container: HTMLElement): void {
  container.innerHTML = '';
}
