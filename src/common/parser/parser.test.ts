import { describe, expect, it } from 'vitest';

import { parseBigInt } from './parse-big-int.js';
import { parseBoolean } from './parse-boolean.js';
import { parseEnum } from './parse-enum.js';
import { ParseError } from './parse-error.js';
import { parseInteger } from './parse-integer.js';
import { parseNumber } from './parse-number.js';

describe('parseNumber', () => {
  it('parses standard decimal', () => {
    expect(parseNumber('3.14')).toBe(3.14);
    expect(parseNumber('  42 ')).toBe(42);
    expect(parseNumber('1e3')).toBe(1000);
    expect(parseNumber(7)).toBe(7);
  });

  it('rejects non-finite, empty, and non-numeric', () => {
    expect(parseNumber('Infinity')).toBeNull();
    expect(parseNumber('NaN')).toBeNull();
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('42abc')).toBeNull();
    expect(parseNumber({})).toBeNull();
    expect(parseNumber(Number.POSITIVE_INFINITY)).toBeNull();
  });

  it('exposes dual API', () => {
    expect(parseNumber.result('1').ok).toBe(true);
    const bad = parseNumber.result('x');
    expect(bad.ok).toBe(false);
    expect(() => parseNumber.orThrow('x')).toThrow(ParseError);
  });
});

describe('parseInteger', () => {
  it('parses safe integers', () => {
    expect(parseInteger('42')).toBe(42);
    expect(parseInteger(-7)).toBe(-7);
  });

  it('rejects fractional and out-of-safe-range', () => {
    expect(parseInteger('42.5')).toBeNull();
    expect(parseInteger('9007199254740993')).toBeNull(); // beyond MAX_SAFE_INTEGER
  });

  it('honours min/max bounds', () => {
    expect(parseInteger('-1', { min: 0 })).toBeNull();
    expect(parseInteger('65535', { min: 1, max: 65_535 })).toBe(65_535);
    expect(parseInteger('65536', { min: 1, max: 65_535 })).toBeNull();
  });

  it('exposes dual API', () => {
    expect(parseInteger.result('3').ok).toBe(true);
    expect(() => parseInteger.orThrow('1.5')).toThrow(/safe integer/);
  });
});

describe('parseBoolean', () => {
  it('accepts common synonyms', () => {
    for (const t of ['true', '1', 'YES', 'On', '  on  ']) {
      expect(parseBoolean(t)).toBe(true);
    }

    for (const f of ['false', '0', 'NO', 'OFF']) {
      expect(parseBoolean(f)).toBe(false);
    }
  });

  it('passes through native booleans', () => {
    expect(parseBoolean(true)).toBe(true);
    expect(parseBoolean(false)).toBe(false);
  });

  it('does not coerce truthy/falsy', () => {
    expect(parseBoolean('')).toBeNull();
    expect(parseBoolean(0)).toBeNull();
    expect(parseBoolean(null)).toBeNull();
    expect(parseBoolean('maybe')).toBeNull();
  });
});

describe('parseEnum', () => {
  it('accepts string literal arrays', () => {
    const p = parseEnum(['debug', 'info', 'warn', 'error'] as const);
    expect(p('warn')).toBe('warn');
    expect(p('unknown')).toBeNull();
  });

  it('rejects non-string inputs', () => {
    const p = parseEnum(['a', 'b'] as const);
    expect(p(1)).toBeNull();
    expect(p(null)).toBeNull();
  });

  it('exposes values for documentation', () => {
    const p = parseEnum(['x', 'y'] as const);
    expect(p.values).toEqual(['x', 'y']);
  });

  it('result and orThrow', () => {
    const p = parseEnum(['a'] as const);
    expect(p.result('a').ok).toBe(true);
    expect(() => p.orThrow('z')).toThrow(ParseError);
  });
});

describe('parseBigInt', () => {
  it('parses decimal strings', () => {
    expect(parseBigInt('123')).toBe(123n);
    expect(parseBigInt('-456')).toBe(-456n);
  });

  it('passes through bigints', () => {
    expect(parseBigInt(7n)).toBe(7n);
  });

  it('rejects floats, scientific notation, garbage', () => {
    expect(parseBigInt('1.5')).toBeNull();
    expect(parseBigInt('5e2')).toBeNull();
    expect(parseBigInt('0x10')).toBeNull();
    expect(parseBigInt('abc')).toBeNull();
  });
});
