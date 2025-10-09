import { describe, expect, test } from 'vitest';
import { normalizeForMath } from '@/lib/text-pre';

describe('normalizeForMath', () => {
  test('unescapes only math delimiters', () => {
    expect(normalizeForMath('\\\\(x\\\\)')).toBe('\\(x\\)');
    expect(normalizeForMath('\\\\[a^2\\\\]')).toBe('\\[a^2\\]');
  });

  test('keeps $$ blocks intact', () => {
    expect(normalizeForMath('$$x^2$$')).toContain('$$');
  });
});
