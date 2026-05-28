import { combineAbortSignals, TimeoutError } from '../async/abort.js';
import type { Result } from '../result/result.js';
import { err, ok } from '../result/result.js';
import type { JsonValue } from '../types/types.js';
import type { ValidationError, Validator } from '../validator/validator.js';
import { HttpDecodeError, HttpError, NetworkError } from './errors.js';

/**
 * Fetch a URL, parse the response as JSON, and (optionally) validate it
 * against a schema. Returns a discriminated Result rather than throwing,
 * so error branches are visible at the type level.
 *
 * Safety opinions baked in:
 *  - **Times out by default** (10s) — no infinite-hang fetches.
 *  - **Validates against schema** when one is supplied — the response
 *    shape is part of the type, not a hope.
 *  - **Distinguishes error kinds** — `NetworkError` (no response),
 *    `HttpError` (status outside 2xx), `HttpDecodeError` (response was
 *    not JSON), `TimeoutError`, `ValidationError` (schema mismatch).
 *
 * @example
 *   const r = await fetchJson('/api/users/me', {
 *     signal: userSignal,
 *     timeout: 5_000,
 *     schema: userSchema,
 *   });
 *   if (!r.ok) return logger.warn('fetch failed', { error: r.error });
 *   const user = r.value;
 *
 * @safety The supplied `fetch` is `globalThis.fetch` by default. Pass
 * `options.fetch` to inject a custom implementation (test stubs, MSW,
 * undici with custom dispatchers).
 */
export async function fetchJson<T = JsonValue>(
  input: RequestInfo | URL,
  options: FetchJsonOptions<T> = {},
): Promise<Result<T, FetchJsonError>> {
  const { fetch: fetchFn = globalThis.fetch, schema, signal, timeout = 10_000, ...init } = options;

  const timeoutSignal = AbortSignal.timeout(timeout);
  const combinedSignal = combineAbortSignals(signal, timeoutSignal);

  let response: Response;
  try {
    response = await fetchFn(input, { ...init, signal: combinedSignal });
  } catch (e) {
    // `AbortSignal.timeout` rejects fetch with a `TimeoutError`-named DOMException.
    if (e instanceof Error && (e.name === 'TimeoutError' || timeoutSignal.aborted)) {
      return err(new TimeoutError(`fetch ${stringifyTarget(input)} timed out after ${timeout}ms`));
    }

    return err(new NetworkError(`fetch ${stringifyTarget(input)} failed`, { cause: e }));
  }

  if (!response.ok) {
    return err(
      new HttpError(`${response.status} ${response.statusText}`, response.status, response),
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (e) {
    return err(new HttpDecodeError('response body was not valid JSON', { cause: e }));
  }

  if (schema) {
    return schema.parse(body);
  }

  return ok(body as T);
}

export interface FetchJsonOptions<T = JsonValue> extends Omit<RequestInit, 'signal'> {
  /** Timeout in milliseconds; defaults to 10_000. */
  timeout?: number;
  /** Caller-supplied abort signal; combined with the timeout signal. */
  signal?: AbortSignal;
  /** Optional Validator to assert the response shape. */
  schema?: Validator<T>;
  /** Inject a custom fetch implementation. */
  fetch?: typeof fetch;
}

export type FetchJsonError =
  | NetworkError
  | HttpError
  | HttpDecodeError
  | TimeoutError
  | ValidationError;

function stringifyTarget(input: RequestInfo | URL): string {
  if (typeof input === 'string') {
    return input;
  }

  if (input instanceof URL) {
    return input.toString();
  }

  if (input instanceof Request) {
    return input.url;
  }

  return String(input);
}
