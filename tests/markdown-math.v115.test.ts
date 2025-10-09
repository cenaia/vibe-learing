import { describe, expect, test } from 'vitest';
import { autoWrapBareTeX, normalizeForMath } from '@/lib/text-pre';

describe('v1.15 markdown + math preprocessing', () => {
  test('keeps existing delimiters', () => {
    const s =
      '\\(x\\) and \\[y\\] and $$z$$';
    expect(autoWrapBareTeX(normalizeForMath(s))).toBe('\\(x\\) and \\[y\\] and $$z$$');
  });

  test('wraps bare TeX in parentheses', () => {
    const s = '可能的公式：( F = G \\frac{m_1 m_2}{r^2} )';
    const out = autoWrapBareTeX(normalizeForMath(s));
    expect(out).toMatch(/\\\(.*\\frac{m_1 m_2}{r\^2}.*\\\)/);
  });

  test('display-looking line becomes begin/end display markers', () => {
    const s = '\n( v = \\sqrt{\\frac{G M}{r}} )\n';
    const out = autoWrapBareTeX(normalizeForMath(s));
    expect(out).toMatch(/\\\[.*\\sqrt{\\frac{G M}{r}}.*\\\]/);
  });

  test('converts legacy $begin markers to standard delimiters', () => {
    const s = '$begin:math:text$ F = ma $end:math:text$';
    expect(normalizeForMath(s)).toBe('\\( F = ma \\)');
  });
});
