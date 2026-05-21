import { describe, expect, test } from 'vitest';

import { isNonEmptyArray } from './is-non-empty-array.js';
import { isNonEmptyString } from './is-non-empty-string.js';
import { isNullish } from './is-nullish.js';
import { isObject } from './is-object.js';
import { isPlainObject } from './is-plain-object.js';
import { isPromise } from './is-promise.js';

describe('isNullish', () => {
  test('null and undefined', () => {
    expect(isNullish(null)).toBe(true);
    expect(isNullish(undefined)).toBe(true);
  });
  test('falsy non-nullish are not nullish', () => {
    expect(isNullish(0)).toBe(false);
    expect(isNullish('')).toBe(false);
    expect(isNullish(false)).toBe(false);
  });
});

describe('isObject', () => {
  test('includes arrays, Maps, functions, class instances', () => {
    expect(isObject({})).toBe(true);
    expect(isObject([])).toBe(true);
    expect(isObject(new Map())).toBe(true);
    expect(isObject(() => 0)).toBe(true);
    expect(isObject(new Date())).toBe(true);
  });
  test('excludes null and primitives', () => {
    expect(isObject(null)).toBe(false);
    expect(isObject('x')).toBe(false);
    expect(isObject(1)).toBe(false);
  });
});

describe('isPlainObject', () => {
  test('plain literals and null-proto', () => {
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject(Object.create(null))).toBe(true);
    expect(isPlainObject({ a: 1 })).toBe(true);
  });
  test('rejects arrays, Maps, Dates, class instances', () => {
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(new Map())).toBe(false);
    expect(isPlainObject(new Date())).toBe(false);
    class C {}
    expect(isPlainObject(new C())).toBe(false);
  });
});

describe('isPromise', () => {
  test('native promises and thenables', () => {
    expect(isPromise(Promise.resolve(1))).toBe(true);
    expect(isPromise({ then: () => undefined })).toBe(true);
  });
  test('rejects non-thenables', () => {
    expect(isPromise({})).toBe(false);
    expect(isPromise(null)).toBe(false);
    expect(isPromise(() => undefined)).toBe(false);
  });
});

describe('isNonEmptyArray', () => {
  test('narrows', () => {
    expect(isNonEmptyArray([])).toBe(false);
    expect(isNonEmptyArray([1])).toBe(true);
  });
});

describe('isNonEmptyString', () => {
  test('basic', () => {
    expect(isNonEmptyString('')).toBe(false);
    expect(isNonEmptyString('x')).toBe(true);
    expect(isNonEmptyString(' ')).toBe(true);
    expect(isNonEmptyString(null)).toBe(false);
  });
});
