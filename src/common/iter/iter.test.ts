import { describe, expect, it } from 'vitest';

import { forEachAsync } from './for-each-async.js';
import { groupConsecutive } from './group-consecutive.js';
import { mapSequential, parallelMap } from './parallel-map.js';
import { unique, uniqueBy } from './unique.js';

describe('unique', () => {
  it('preserves first-seen order', () => {
    expect(unique([3, 1, 3, 2, 1])).toEqual([3, 1, 2]);
  });
});

describe('uniqueBy', () => {
  it('dedups by derived key', () => {
    const users = [
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
      { id: 'a', n: 3 },
    ];

    expect(uniqueBy(users, (u) => u.id)).toEqual([
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
    ]);
  });
});

describe('groupConsecutive', () => {
  it('groups runs', () => {
    expect(groupConsecutive([1, 1, 2, 3, 3, 1])).toEqual([[1, 1], [2], [3, 3], [1]]);
  });

  it('empty input returns empty', () => {
    expect(groupConsecutive([])).toEqual([]);
  });

  it('custom equality', () => {
    // eslint-disable-next-line @typescript-eslint/prefer-string-starts-ends-with -- comparing equality of first chars, not prefix-of
    const r = groupConsecutive(['ax', 'ay', 'bz'], (a, b) => a[0] === b[0]);
    expect(r).toEqual([['ax', 'ay'], ['bz']]);
  });
});

describe('parallelMap', () => {
  it('preserves input order', async () => {
    const delays = [20, 5, 10];
    const r = await parallelMap(
      delays,
      async (d, i) => await new Promise((res) => setTimeout(() => res(i), d)),
    );

    expect(r).toEqual([0, 1, 2]);
  });
});

describe('mapSequential', () => {
  it('runs one at a time', async () => {
    let inFlight = 0;
    let peak = 0;
    await mapSequential([1, 2, 3], async () => {
      inFlight++;
      peak = Math.max(peak, inFlight);
      await new Promise((r) => setTimeout(r, 5));
      inFlight--;
    });

    expect(peak).toBe(1);
  });
});

describe('forEachAsync', () => {
  it('iterates with index', async () => {
    const seen: Array<[number, number]> = [];
    await forEachAsync([10, 20, 30], (v, i) => {
      seen.push([v, i]);
    });

    expect(seen).toEqual([
      [10, 0],
      [20, 1],
      [30, 2],
    ]);
  });
});
