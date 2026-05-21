import { describe, expect, test } from 'vitest';

import { nullishFirst, nullishLast } from './nullish.js';
import {
  compareBigInts,
  compareDates,
  compareNumbers,
  compareStrings,
  compareStringsLocalized,
} from './primitives.js';
import { byProperty, thenCompare } from './then-compare.js';
import { ASCENDING, DESCENDING } from './types.js';

describe('compareNumbers', () => {
  test('ascending and descending', () => {
    expect([3, 1, 2].sort(compareNumbers())).toEqual([1, 2, 3]);
    expect([3, 1, 2].sort(compareNumbers(DESCENDING))).toEqual([3, 2, 1]);
  });
});

describe('compareBigInts', () => {
  test('clamps to tri-state', () => {
    const cmp = compareBigInts();
    expect(cmp(2n ** 100n, 0n)).toBe(1);
    expect(cmp(0n, 2n ** 100n)).toBe(-1);
    expect(cmp(7n, 7n)).toBe(0);
  });
});

describe('compareDates', () => {
  test('by timestamp', () => {
    const a = new Date('2020-01-01');
    const b = new Date('2021-01-01');
    expect(compareDates()(a, b)).toBeLessThan(0);
  });
});

describe('compareStrings', () => {
  test('lexicographic', () => {
    expect(['b', 'a', 'A'].sort(compareStrings())).toEqual(['A', 'a', 'b']);
  });
});

describe('compareStringsLocalized', () => {
  test('honours locale options', () => {
    const cmp = compareStringsLocalized('en', { sensitivity: 'base' }, ASCENDING);
    // 'A' and 'a' compare equal at base sensitivity.
    expect(cmp('A', 'a')).toBe(0);
  });
});

describe('thenCompare', () => {
  test('first non-zero wins', () => {
    const items = [
      { a: 1, b: 2 },
      { a: 1, b: 1 },
      { a: 0, b: 99 },
    ];
    items.sort(thenCompare(byProperty('a'), byProperty('b')));
    expect(items).toEqual([
      { a: 0, b: 99 },
      { a: 1, b: 1 },
      { a: 1, b: 2 },
    ]);
  });
});

describe('byProperty', () => {
  test('with property name', () => {
    const r = [{ n: 3 }, { n: 1 }].sort(byProperty('n'));
    expect(r.map((x) => x.n)).toEqual([1, 3]);
  });
  test('with accessor function', () => {
    const r = [{ n: 3 }, { n: 1 }].sort(byProperty((x) => x.n));
    expect(r.map((x) => x.n)).toEqual([1, 3]);
  });
});

describe('nullish wrappers', () => {
  test('nullishFirst puts null at the start', () => {
    // Note: Array.prototype.sort always moves `undefined` elements to the end
    // before calling the comparator (per ECMAScript spec), so `nullishFirst`
    // can only control the placement of `null`. Use a dedicated sort helper
    // if you need `undefined` at the start.
    const items = [3, null, 1, null, 2];
    items.sort(nullishFirst(compareNumbers()));
    expect(items.slice(0, 2).every((x) => x === null)).toBe(true);
    expect(items.slice(2)).toEqual([1, 2, 3]);
  });
  test('nullishLast puts undefined/null at the end', () => {
    const items = [3, null, 1, undefined, 2];
    items.sort(nullishLast(compareNumbers()));
    expect(items.slice(0, 3)).toEqual([1, 2, 3]);
    expect(items.slice(3).every((x) => x === null || x === undefined)).toBe(true);
  });
});
