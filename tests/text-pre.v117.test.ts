import { expect, test } from 'vitest';
import { normalizeForMath, autoWrapBareTeX } from '@/lib/text-pre';

test('keeps existing delimiters', () => {
  const input = '\\(x\\), \\[y\\], $$z$$';
  const output = autoWrapBareTeX(normalizeForMath(input));
  expect(output).toBe(input);
});

test('wraps bare TeX in parentheses', () => {
  const input = '可能的公式：( F = G \\\\frac{m_1 m_2}{r^2} )';
  const output = autoWrapBareTeX(normalizeForMath(input));
  expect(output).toMatch(/\\\(.*\\frac.*\\\)/);
});
