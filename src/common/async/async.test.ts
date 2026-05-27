import { describe, expect, test } from 'vitest';

import { combineAbortSignals, sleep, TimeoutError, withTimeout } from './abort.js';
import { lazy, lazyAsync } from './lazy.js';
import { retry } from './retry.js';

describe('combineAbortSignals', () => {
  test('aborts when any input aborts', () => {
    const a = new AbortController();
    const b = new AbortController();
    const combined = combineAbortSignals(a.signal, b.signal);
    expect(combined.aborted).toBe(false);
    b.abort('via b');
    expect(combined.aborted).toBe(true);
    expect(combined.reason).toBe('via b');
  });

  test('returns a never-aborting signal when given none', () => {
    expect(combineAbortSignals().aborted).toBe(false);
  });
});

describe('sleep', () => {
  test('resolves after delay', async () => {
    const start = Date.now();
    await sleep(20);
    expect(Date.now() - start).toBeGreaterThanOrEqual(15);
  });

  test('aborts mid-sleep', async () => {
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort('cancel'), 10);
    await expect(sleep(1_000, ctrl.signal)).rejects.toBe('cancel');
  });
});

describe('withTimeout', () => {
  test('resolves underlying promise within window', async () => {
    expect(await withTimeout(Promise.resolve(7), 50)).toBe(7);
  });

  test('rejects with TimeoutError after window', async () => {
    const slow = new Promise<number>((res) => setTimeout(() => res(1), 50));
    await expect(withTimeout(slow, 10)).rejects.toBeInstanceOf(TimeoutError);
  });

  test('respects external abort signal', async () => {
    const ctrl = new AbortController();
    const slow = new Promise<number>((res) => setTimeout(() => res(1), 100));
    const p = withTimeout(slow, 1_000, { signal: ctrl.signal });
    ctrl.abort('external');
    await expect(p).rejects.toBe('external');
  });
});

describe('retry', () => {
  test('returns first success', async () => {
    let calls = 0;
    const r = await retry(
      async () => {
        calls++;
        if (calls < 3) throw new Error('flake');
        return 'ok';
      },
      { initialDelay: 1, jitter: 0 },
    );
    expect(r).toBe('ok');
    expect(calls).toBe(3);
  });

  test('honours attempts cap', async () => {
    let calls = 0;
    await expect(
      retry(
        async () => {
          calls++;
          throw new Error('always');
        },
        { attempts: 2, initialDelay: 1, jitter: 0 },
      ),
    ).rejects.toThrow('always');
    expect(calls).toBe(2);
  });

  test('respects shouldRetry', async () => {
    let calls = 0;
    await expect(
      retry(
        async () => {
          calls++;
          throw new TypeError('non-retryable');
        },
        {
          attempts: 5,
          initialDelay: 1,
          jitter: 0,
          shouldRetry: (e) => !(e instanceof TypeError),
        },
      ),
    ).rejects.toBeInstanceOf(TypeError);
    expect(calls).toBe(1);
  });
});

describe('lazy', () => {
  test('computes once', () => {
    let calls = 0;
    const l = lazy(() => {
      calls++;
      return calls;
    });
    expect(l.hasValue).toBe(false);
    expect(l.value).toBe(1);
    expect(l.value).toBe(1);
    expect(calls).toBe(1);
  });

  test('reset forgets cached value', () => {
    let calls = 0;
    const l = lazy(() => ++calls);
    void l.value;
    l.reset();
    expect(l.value).toBe(2);
  });
});

describe('lazyAsync', () => {
  test('shares pending promise', async () => {
    let calls = 0;
    const l = lazyAsync(async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 5));
      return calls;
    });
    const [a, b] = await Promise.all([l.value(), l.value()]);
    expect(a).toBe(1);
    expect(b).toBe(1);
    expect(calls).toBe(1);
  });
});
