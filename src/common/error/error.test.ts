import { describe, expect, test } from 'vitest';

import { BaseError } from './base-error.js';
import { ExpectedError } from './expected-error.js';
import { throwError } from './throw-error.js';
import { wrapError } from './wrap-error.js';

describe('BaseError', () => {
  test('derives name from subclass', () => {
    class NotFoundError extends BaseError {}
    const e = new NotFoundError('missing');
    expect(e.name).toBe('NotFoundError');
    expect(e.message).toBe('missing');
    expect(e).toBeInstanceOf(Error);
  });

  test('preserves cause', () => {
    const cause = new RangeError('oops');
    const e = new BaseError('wrapped', { cause });
    expect(e.cause).toBe(cause);
  });
});

describe('ExpectedError', () => {
  test('exposes code', () => {
    const e = new ExpectedError('not found', { code: 'USER_NOT_FOUND' });
    expect(e.name).toBe('ExpectedError');
    expect(e.code).toBe('USER_NOT_FOUND');
  });

  test('code is optional', () => {
    expect(new ExpectedError('msg').code).toBeUndefined();
  });
});

describe('wrapError', () => {
  test('returns Error untouched', () => {
    const e = new TypeError('x');
    expect(wrapError(e)).toBe(e);
  });

  test('wraps non-Error throws with cause', () => {
    const wrapped = wrapError('plain string');
    expect(wrapped).toBeInstanceOf(Error);
    expect(wrapped.message).toMatch(/plain string/);
    expect((wrapped as { cause?: unknown }).cause).toBe('plain string');
  });
});

describe('throwError', () => {
  test('throws Error from string', () => {
    expect(() => throwError('bad')).toThrow(/bad/);
  });

  test('throws given Error', () => {
    const e = new RangeError('r');
    expect(() => throwError(e)).toThrow(e);
  });
});
