import { describe, expect, it } from 'vitest';

import { EMPTY_ARRAY, EMPTY_OBJECT } from './empty.js';
import { freezeDeep } from './freeze-deep.js';
import { frozenDictionary } from './frozen-dictionary.js';
import { mapValues } from './map-values.js';
import { omit } from './omit.js';
import { pick } from './pick.js';
import { pojo } from './pojo.js';

describe('pojo', () => {
  it('has no prototype', () => {
    const o = pojo<string, number>();
    expect(Object.getPrototypeOf(o)).toBeNull();
    expect('toString' in o).toBe(false);
  });

  it('copies initial entries', () => {
    const o = pojo({ a: 1, b: 2 });
    expect(o.a).toBe(1);
    expect(o.b).toBe(2);
  });

  it('resists __proto__ pollution from untrusted keys', () => {
    const o = pojo();
    const key = '__proto__';
    o[key] = { polluted: true };
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- inline assertion makes "is a fresh {} polluted?" check read more directly
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });
});

describe('frozenDictionary', () => {
  it('cannot mutate', () => {
    const d = frozenDictionary({ a: 1, b: 2 });
    expect(() => {
      (d as { a: number }).a = 9;
    }).toThrow();
  });
});

describe('EMPTY_ARRAY / EMPTY_OBJECT', () => {
  it('are frozen singletons', () => {
    expect(Object.isFrozen(EMPTY_ARRAY)).toBe(true);
    expect(Object.isFrozen(EMPTY_OBJECT)).toBe(true);
    expect(EMPTY_ARRAY).toEqual([]);
  });
});

describe('pick', () => {
  it('selects only requested present keys', () => {
    const r = pick({ a: 1, b: 2, c: 3 }, ['a', 'c']);
    expect(r).toEqual({ a: 1, c: 3 });
  });

  it('skips absent keys without inserting undefined', () => {
    // @ts-expect-error -- deliberately passing a key not in the source type, to verify runtime behavior on absent keys
    const r = pick({ a: 1 }, ['a', 'b']);
    expect(Object.keys(r)).toEqual(['a']);
  });
});

describe('omit', () => {
  it('excludes the listed keys', () => {
    const r = omit({ a: 1, b: 2, c: 3 }, ['b']);
    expect(r).toEqual({ a: 1, c: 3 });
  });
});

describe('freezeDeep', () => {
  it('freezes nested plain objects and arrays', () => {
    const o = freezeDeep({ list: [{ x: 1 }] });
    expect(Object.isFrozen(o)).toBe(true);
    expect(Object.isFrozen(o.list)).toBe(true);
    expect(Object.isFrozen(o.list[0])).toBe(true);
  });

  it('does not freeze class instances', () => {
    const date = new Date();
    freezeDeep({ date });
    expect(Object.isFrozen(date)).toBe(false);
  });
});

describe('mapValues', () => {
  it('maps preserving keys', () => {
    expect(mapValues({ a: 1, b: 2 }, (n) => n * 10)).toEqual({ a: 10, b: 20 });
  });

  it('passes key to fn', () => {
    const r = mapValues({ a: 1, b: 2 }, (_, k) => k);
    expect(r).toEqual({ a: 'a', b: 'b' });
  });
});
