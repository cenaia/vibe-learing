/**
 * v1.10: Lazy KaTeX bootstrap for react-markdown rendering
 * Ensures KaTeX CSS is loaded before rendering
 */

let katexReady: Promise<void> | null = null;

export function ensureKatex(): Promise<void> {
  if (katexReady) return katexReady;

  katexReady = (async () => {
    // KaTeX CSS is mandatory for visuals
    // @ts-ignore - Dynamic CSS import
    await import('katex/dist/katex.min.css');
    // Modules are tree-shaken by Vite and loaded on demand by React/rehype-katex
  })();

  return katexReady;
}
