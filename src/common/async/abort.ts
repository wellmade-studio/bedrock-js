/**
 * Combine several abort signals into one. The returned signal aborts as
 * soon as *any* input aborts, propagating the first abort `reason`.
 *
 * Falsy inputs are ignored; pass `undefined` for absent signals.
 *
 * @example
 *   const combined = combineAbortSignals(userSignal, AbortSignal.timeout(5_000));
 *   await fetch(url, { signal: combined });
 */
export function combineAbortSignals(
  ...signals: ReadonlyArray<AbortSignal | undefined>
): AbortSignal {
  const present = signals.filter((s): s is AbortSignal => s !== undefined);
  if (present.length === 0) {
    return new AbortController().signal;
  }

  if (present.length === 1) {
    return present[0]!;
  }

  // Native combination (Node 20+, modern browsers).
  if (typeof AbortSignal.any === 'function') {
    return AbortSignal.any(present);
  }

  const controller = new AbortController();
  for (const s of present) {
    if (s.aborted) {
      controller.abort(s.reason);
      break;
    }

    s.addEventListener('abort', () => controller.abort(s.reason), { once: true });
  }

  return controller.signal;
}

/**
 * Sleep for `ms` milliseconds, honouring an optional `AbortSignal`. If the
 * signal aborts before the delay elapses, the returned promise rejects
 * with the signal's `reason`.
 */
export async function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    throw signal.reason;
  }

  return await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(signal!.reason);
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Race a promise against a timeout. If the timeout fires first, the
 * returned promise rejects with `TimeoutError`. Otherwise it resolves
 * (or rejects) with the underlying promise's outcome.
 *
 * If a `signal` is provided, aborting it cancels the timer and rejects
 * with the signal's `reason`.
 */
export async function withTimeout<T>(
  promise: PromiseLike<T>,
  ms: number,
  options: { signal?: AbortSignal; message?: string } = {},
): Promise<T> {
  const { message = `operation timed out after ${ms}ms`, signal } = options;

  return await new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);

      return;
    }

    const timer = setTimeout(() => {
      cleanup();
      reject(new TimeoutError(message));
    }, ms);

    const onAbort = () => {
      cleanup();
      reject(signal!.reason);
    };

    const cleanup = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    };

    signal?.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (v) => {
        cleanup();
        resolve(v);
      },
      (e) => {
        cleanup();
        reject(e);
      },
    );
  });
}

export class TimeoutError extends Error {
  override readonly name = 'TimeoutError';
}
