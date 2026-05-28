import { describe, expect, it } from 'vitest';

import {
  all,
  andThen,
  err,
  fromPromise,
  fromThrowing,
  isErr,
  isOk,
  map,
  mapErr,
  ok,
  Result,
  unwrap,
  unwrapOr,
  unwrapOrElse,
} from './result.js';

describe('Result', () => {
  it('ok/err produce discriminated shapes', () => {
    expect(ok(1)).toEqual({ ok: true, value: 1 });
    expect(err('bad')).toEqual({ ok: false, error: 'bad' });
  });

  it('isOk/isErr narrow correctly', () => {
    const r: Result<number, string> = ok(1);
    if (isOk(r)) {
      expect(r.value).toBe(1);
    }

    if (isErr(r)) {
      expect.fail('should not be Err');
    }
  });

  it('unwrap returns value or throws', () => {
    expect(unwrap(ok(7))).toBe(7);
    expect(() => unwrap(err(new TypeError('nope')))).toThrow(TypeError);
    expect(() => unwrap(err('plain'))).toThrow(/plain/);
  });

  it('unwrapOr / unwrapOrElse', () => {
    const okR: Result<number, string> = ok(7);
    const errR: Result<number, string> = err('hello');
    expect(unwrapOr(okR, 0)).toBe(7);
    expect(unwrapOr(errR, 0)).toBe(0);
    expect(unwrapOrElse(errR, (e) => e.length)).toBe(5);
  });

  it('map / mapErr / andThen', () => {
    const okR: Result<number, string> = ok(2);
    const errR: Result<number, string> = err('e');
    expect(map(okR, (n) => n * 3)).toEqual(ok(6));
    // For Err inputs the callback never runs; explicit type args needed
    // because TS narrows `errR` to Err<string> via the declared assignment
    // and then can't infer T at the map call site.
    expect(map<number, number, string>(errR, (n) => n * 3)).toEqual(err('e'));
    expect(mapErr(errR, (e) => e.toUpperCase())).toEqual(err('E'));
    expect(andThen(okR, (n) => ok(n + 1))).toEqual(ok(3));
    expect(andThen(okR, () => err('stop') as Result<number, string>)).toEqual(err('stop'));
    expect(andThen<number, number, string>(errR, (n) => ok(n + 1))).toEqual(err('e'));
  });

  it('all collects values or returns first Err', () => {
    const ok1: Result<number, string> = ok(1);
    const ok2: Result<number, string> = ok(2);
    const ok3: Result<number, string> = ok(3);
    const boom: Result<number, string> = err('boom');
    expect(all([ok1, ok2, ok3])).toEqual(ok([1, 2, 3]));
    expect(all([ok1, boom, ok3])).toEqual(err('boom'));
  });

  it('fromThrowing wraps thrown values', () => {
    expect(fromThrowing(() => 1)).toEqual(ok(1));
    const r = fromThrowing(() => {
      throw new RangeError('out');
    });

    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toBeInstanceOf(RangeError);
    }
  });

  it('fromThrowing remaps thrown values', () => {
    const r = fromThrowing(
      () => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- deliberately throwing a non-Error to verify the remapper
        throw 'string-thrown';
      },
      (e) => ({ kind: 'odd', value: e }),
    );

    expect(r).toEqual(err({ kind: 'odd', value: 'string-thrown' }));
  });

  it('fromPromise wraps resolved/rejected', async () => {
    await expect(fromPromise(Promise.resolve(1))).resolves.toEqual(ok(1));
    const rejected = await fromPromise(Promise.reject(new Error('x')));
    expect(rejected.ok).toBe(false);
  });

  it('Result namespace bundles all helpers', () => {
    const r = Result.fromThrowing(() => 1);
    expect(Result.isOk(r)).toBe(true);
    expect(Result.unwrap(r)).toBe(1);
    const mapped = Result.map(r, (n) => n + 1);
    expect(Result.isOk(mapped) && mapped.value).toBe(2);
  });
});
