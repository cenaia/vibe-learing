declare module 'markdown-it-katex' {
  import type MarkdownIt from 'markdown-it';

  interface KatexOptions {
    throwOnError?: boolean;
    strict?: boolean;
  }

  function katex(md: MarkdownIt, options?: KatexOptions): void;
  export = katex;
}
