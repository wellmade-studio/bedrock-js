import { sleep } from './abort.js';

/**
 * Retry an asynchronous operation with exponential backoff and jitter.
 *
 * Defaults are tuned for transient I/O failures (3 attempts, 100ms base
 * delay capped at 5s). The supplied `signal` is honoured between attempts;
 * pass it through to the operation as well so an aborted attempt
 * short-circuits.
 *
 * @param fn         The async operation, called as `fn(attempt)` with a
 *                   1-based attempt counter.
 * @param options.attempts        Total attempts including the first try
 *                                (default 3).
 * @param options.initialDelay    Delay before the second attempt, in ms
 *                                (default 100).
 * @param options.maxDelay        Cap on individual delays (default 5_000).
 * @param options.jitter          Jitter fraction in `[0, 1]` (default 0.5).
 * @param options.shouldRetry     Predicate to decide whether an error is
 *                                retryable; defaults to "yes" for every
 *                                Error.
 * @param options.signal          Abort signal; aborts cancel the wait
 *                                between attempts.
 *
 * @safety The operation might run up to `attempts` times. Make sure it is
 * idempotent before enabling retries — re-issuing a non-idempotent
 * request (e.g. a payment) is dangerous.
 */
export async function retry<T>(
  fn: (attempt: number) => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const {
    attempts = 3,
    initialDelay = 100,
    jitter = 0.5,
    maxDelay = 5000,
    shouldRetry = () => true,
    signal,
  } = options;

  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    if (signal?.aborted) {
      throw signal.reason;
    }

    try {
      return await fn(attempt);
    } catch (e) {
      lastError = e;
      if (attempt === attempts || !shouldRetry(e, attempt)) {
        throw e;
      }

      const base = Math.min(initialDelay * 2 ** (attempt - 1), maxDelay);
      // Math.random() is the right tool here: retry jitter is the
      // canonical case for nondeterminism (decorrelating client backoffs
      // to avoid thundering herds). Seeding would defeat the purpose.
      // eslint-disable-next-line no-restricted-syntax -- retry jitter must be unseeded
      const wait = base * (1 + (Math.random() * 2 - 1) * jitter);
      await sleep(Math.max(0, wait), signal);
    }
  }

  // Unreachable — the loop either returns or throws above.
  throw lastError;
}

export interface RetryOptions {
  attempts?: number;
  initialDelay?: number;
  maxDelay?: number;
  jitter?: number;
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  signal?: AbortSignal;
}
