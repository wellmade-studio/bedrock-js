import { describe, expect, it } from 'vitest';

import { isNonEmptyArray } from './is-non-empty-array.js';
import { isNonEmptyString } from './is-non-empty-string.js';
import { isNullish } from './is-nullish.js';
import { isObject } from './is-object.js';
import { isPlainObject } from './is-plain-object.js';
import { isPromise } from './is-promise.js';

describe('isNullish', () => {
  it('null and undefined', () => {
    expect(isNullish(null)).toBe(true);
    expect(isNullish(undefined)).toBe(true);
  });

  it('falsy non-nullish are not nullish', () => {
    expect(isNullish(0)).toBe(false);
    expect(isNullish('')).toBe(false);
    expect(isNullish(false)).toBe(false);
  });
});

describe('isObject', () => {
  it('includes arrays, Maps, functions, class instances', () => {
    expect(isObject({})).toBe(true);
    expect(isObject([])).toBe(true);
    expect(isObject(new Map())).toBe(true);
    expect(isObject(() => 0)).toBe(true);
    expect(isObject(new Date())).toBe(true);
  });

  it('excludes null and primitives', () => {
    expect(isObject(null)).toBe(false);
    expect(isObject('x')).toBe(false);
    expect(isObject(1)).toBe(false);
  });
});

describe('isPlainObject', () => {
  it('plain literals and null-proto', () => {
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject(Object.create(null))).toBe(true);
    expect(isPlainObject({ a: 1 })).toBe(true);
  });

  it('rejects arrays, Maps, Dates, class instances', () => {
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(new Map())).toBe(false);
    expect(isPlainObject(new Date())).toBe(false);
    // eslint-disable-next-line @typescript-eslint/no-extraneous-class -- deliberate empty class fixture for guard test
    class C {}
    expect(isPlainObject(new C())).toBe(false);
  });
});

describe('isPromise', () => {
  it('native promises and thenables', () => {
    expect(isPromise(Promise.resolve(1))).toBe(true);
    // eslint-disable-next-line unicorn/no-thenable -- deliberate thenable fixture for isPromise test
    expect(isPromise({ then: () => undefined })).toBe(true);
  });

  it('rejects non-thenables', () => {
    expect(isPromise({})).toBe(false);
    expect(isPromise(null)).toBe(false);
    expect(isPromise(() => undefined)).toBe(false);
  });
});

describe('isNonEmptyArray', () => {
  it('narrows', () => {
    expect(isNonEmptyArray([])).toBe(false);
    expect(isNonEmptyArray([1])).toBe(true);
  });
});

describe('isNonEmptyString', () => {
  it('basic', () => {
    expect(isNonEmptyString('')).toBe(false);
    expect(isNonEmptyString('x')).toBe(true);
    expect(isNonEmptyString(' ')).toBe(true);
    expect(isNonEmptyString(null)).toBe(false);
  });
});
