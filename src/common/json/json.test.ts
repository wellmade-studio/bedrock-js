import { describe, expect, test } from 'vitest';

import { ValidationError } from '../validator/validator.js';
import { parseJson } from './parse-json.js';
import { stringifyJson } from './stringify-json.js';

describe('parseJson', () => {
  test('returns value or null', () => {
    expect(parseJson('{"a":1}')).toEqual({ a: 1 });
    expect(parseJson('not json')).toBeNull();
  });
  test('.result returns SyntaxError on bad input', () => {
    const bad = parseJson.result('{bad}');
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.error).toBeInstanceOf(SyntaxError);
  });
  test('.orThrow propagates SyntaxError', () => {
    expect(() => parseJson.orThrow('bad')).toThrowError(SyntaxError);
  });
  test('.withSchema validates after parsing', () => {
    const schema = {
      parse(input: unknown) {
        if (
          typeof input === 'object' &&
          input !== null &&
          'n' in input &&
          typeof (input as { n: unknown }).n === 'number'
        ) {
          return { ok: true as const, value: { n: (input as { n: number }).n } };
        }
        return { ok: false as const, error: new ValidationError('bad shape') };
      },
    };
    expect(parseJson.withSchema(schema, '{"n":3}')).toEqual({ ok: true, value: { n: 3 } });
    expect(parseJson.withSchema(schema, '{"n":"x"}').ok).toBe(false);
    expect(parseJson.withSchema(schema, '{bad').ok).toBe(false);
  });
});

describe('stringifyJson', () => {
  test('passes options to native serialiser', () => {
    expect(stringifyJson({ a: 1 }, { indent: 2 })).toBe('{\n  "a": 1\n}');
  });
  test('sortKeys produces deterministic output', () => {
    expect(stringifyJson({ b: 1, a: 2 }, { sortKeys: true })).toBe('{"a":2,"b":1}');
    // Nested
    expect(stringifyJson({ z: { y: 1, x: 2 } }, { sortKeys: true })).toBe('{"z":{"x":2,"y":1}}');
  });
});
