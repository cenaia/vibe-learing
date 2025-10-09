/**
 * v1.15: Jupyter-style Markdown + LaTeX renderer.
 * Normalizes text, auto-wraps bare TeX, and defers MathJax typesetting.
 */
import { useEffect, useMemo, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { autoWrapBareTeX, normalizeForMath } from '@/lib/text-pre';
import { ensureMathJax, typesetNow } from '@/lib/mathjax';

type Props = {
  content: string;
  className?: string;
  'data-testid'?: string;
};

export default function ThinkingRenderedBox({
  content,
  className,
  'data-testid': dataTestId = 'thinking-rendered-box',
  ...rest
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  console.log('[Vibe] text-pre imports:', { normalizeForMath, autoWrapBareTeX });

  const raw = content ?? '';

  const normalized = useMemo(() => {
    const result = normalizeForMath(raw);
    console.debug('[Vibe] Stage B — normalized:', result.slice(0, 200));
    return result;
  }, [raw]);

  const wrapped = useMemo(() => {
    const result = autoWrapBareTeX(normalized);
    console.debug('[Vibe] Stage C — wrapped:', result.slice(0, 200));
    return result;
  }, [normalized]);

  const prepared = useMemo(() => wrapped, [wrapped]);

  (window as any).__vibeTrace = {
    raw,
    normalized,
    wrapped,
    prepared
  };

  console.table({
    A_raw_len: raw.length,
    B_norm_len: normalized.length,
    C_wrap_len: wrapped.length,
    D_prepared_len: prepared.length,
    sample: prepared.slice(0, 120)
  });

  useEffect(() => {
    (async () => {
      await ensureMathJax();
      if (hostRef.current) {
        console.log('[Vibe] Triggering typeset...');
        await typesetNow(hostRef.current);
        console.log('[Vibe] Typeset done.');
      }
    })().catch(console.error);
  }, [prepared]);

  const baseClasses =
    'rounded-2xl border p-4 bg-white dark:bg-neutral-900 prose prose-sm max-w-none dark:prose-invert overflow-x-auto';
  const mergedClassName = className ? `${baseClasses} ${className}` : baseClasses;

  return (
    <div
      ref={hostRef}
      data-testid={dataTestId}
      className={mergedClassName}
      {...rest}
    >
      <ReactMarkdown
        remarkPlugins={[
          [remarkMath, { singleDollarTextMath: true }],
          [remarkGfm, { singleTilde: false }]
        ]}
      >
        {prepared}
      </ReactMarkdown>
    </div>
  );
}
