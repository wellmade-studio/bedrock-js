import { describe, expect, test } from 'vitest';

import { buildParser } from './_build-parser.js';
import { ParseError } from './parse-error.js';

const parseEven = buildParser(
  (input: string) => {
    const n = Number(input);
    return Number.isFinite(n) && n % 2 === 0 ? n : null;
  },
  (input) => `expected even number, got ${JSON.stringify(input)}`,
);

describe('buildParser', () => {
  test('default style returns null on failure', () => {
    expect(parseEven('4')).toBe(4);
    expect(parseEven('3')).toBeNull();
    expect(parseEven('bad')).toBeNull();
  });

  test('.result returns Result with ParseError', () => {
    const ok = parseEven.result('6');
    expect(ok).toEqual({ ok: true, value: 6 });
    const bad = parseEven.result('7');
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.error).toBeInstanceOf(ParseError);
      expect(bad.error.message).toContain('"7"');
    }
  });

  test('.orThrow returns value or throws ParseError', () => {
    expect(parseEven.orThrow('2')).toBe(2);
    expect(() => parseEven.orThrow('1')).toThrowError(ParseError);
  });
});
