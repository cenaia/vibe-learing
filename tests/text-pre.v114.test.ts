import { describe, expect, test } from 'vitest';
import { autoWrapBareTeX, normalizeForMath } from '@/lib/text-pre';

describe('autoWrapBareTeX', () => {
  test('auto-wraps bare TeX in parentheses', () => {
    const raw = '1. 万有引力定律: ( F = G \\frac{m_1 m_2}{r^2} )';
    const output = autoWrapBareTeX(normalizeForMath(raw));
    expect(output).toMatch(/\\\(.*\\frac{m_1 m_2}{r\^2}.*\\\)/);
  });

  test('wraps display-like lines', () => {
    const raw = '\n( v = \\sqrt{\\frac{G M}{r}} )\n';
    const output = autoWrapBareTeX(normalizeForMath(raw));
    expect(output).toMatch(/\\\[.*\\sqrt{\\frac{G M}{r}}.*\\\]/);
  });

  test('does not double-wrap existing delimiters', () => {
    const raw = '公式: \\( a^2 + b^2 = c^2 \\)';
    expect(autoWrapBareTeX(normalizeForMath(raw))).toBe(normalizeForMath(raw));
  });

  test('skips wrapping inside existing display math blocks', () => {
    const raw = '$$ \\mathcal{F}(f(t)) = \\int f(t) e^{-j\\omega t} dt $$';
    expect(autoWrapBareTeX(normalizeForMath(raw))).toBe(normalizeForMath(raw));
  });
});
