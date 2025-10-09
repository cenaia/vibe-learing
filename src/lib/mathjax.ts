/**
 * v1.16: MathJax loader tuned to Jupyter-style Markdown rendering.
 * Lazily injects MathJax and exposes a typeset helper for rendered Markdown.
 */

declare global {
  interface Window {
    MathJax?: any;
  }
}

let loader: Promise<void> | null = null;

export async function ensureMathJax(): Promise<void> {
  if (window.MathJax?.typesetPromise) return;
  if (!loader) {
    window.MathJax = {
      tex: {
        inlineMath: [
          ['$', '$'],
          ['\\(', '\\)']
        ],
        displayMath: [
          ['$$', '$$'],
          ['\\[', '\\]']
        ],
        processEscapes: true
      },
      options: {
        renderActions: {
          addMenu: []
        }
      },
      startup: {
        typeset: false
      }
    };

    loader = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('MathJax load failed'));
      document.head.appendChild(script);
    }).then(() => window.MathJax?.startup?.promise);
  }

  await loader;
}

export async function typesetNow(root?: Element | Document): Promise<void> {
  await ensureMathJax();
  const MJ = window.MathJax;
  if (MJ?.typesetPromise) {
    await MJ.typesetPromise([root ?? document.body]);
  }
}
