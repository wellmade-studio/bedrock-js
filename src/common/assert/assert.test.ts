import { describe, expect, it } from 'vitest';

import { assert, assertExists, AssertionError, assertNever, invariant } from './assert.js';

describe('assert', () => {
  it('passes on truthy', () => {
    expect(() => assert(true)).not.toThrow();
    expect(() => assert(1)).not.toThrow();
    expect(() => assert('x')).not.toThrow();
  });

  it('throws AssertionError on falsy', () => {
    expect(() => assert(false)).toThrow(AssertionError);
    expect(() => assert(0, 'must be set')).toThrow(/must be set/);
    expect(() => assert(null)).toThrow(/assertion failed/);
  });
});

describe('assertExists', () => {
  it('narrows non-nullish', () => {
    const x: number | null = 1;
    assertExists(x);
    expect(x).toBe(1);
  });

  it('throws on null/undefined with name', () => {
    expect(() => assertExists(null, 'user')).toThrow(/expected user to exist/);
    expect(() => assertExists(undefined)).toThrow(/expected value to exist/);
  });
});

describe('assertNever', () => {
  it('always throws', () => {
    expect(() => assertNever('x' as never)).toThrow(/unexpected value/);
  });
});

describe('invariant', () => {
  it('throws "invariant violated" by default', () => {
    expect(() => invariant(false)).toThrow(/invariant violated/);
    expect(() => invariant(0, 'count must be positive')).toThrow(/count must be positive/);
  });
});
