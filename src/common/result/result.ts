/**
 * A discriminated-union return type for operations that can fail in expected,
 * recoverable ways. `Result<T, E>` makes the error path part of the function's
 * type, so the caller has to acknowledge it.
 *
 * Use it when:
 * - The caller benefits from knowing *why* something failed (`ParseError`
 *   reason, `HttpError` status code, `ValidationError` field paths).
 * - The "failure" is a normal outcome, not a bug (parsing user input, fetching
 *   data, validating a form).
 *
 * Do **not** use it for:
 * - Programmer errors (invariants, type mismatches, "this can't happen"). Use
 *   {@link invariant} or throw — those failures should be loud and stop the
 *   process, not become silent control flow.
 * - Simple null-checks where the reason for absence is uninteresting. The
 *   bedrock parsers expose `parseX(input): T | null` for that case; use
 *   `parseX.result(input)` only when you need the reason.
 *
 * @safety Object-literal shape — not class instances. Use `result.ok` to
 * discriminate, and read `result.value` / `result.error` only inside the
 * corresponding branch. `unwrap` throws; prefer pattern-matching at the call
 * site.
 */
export type Result<T, E = Error> = Ok<T> | Err<E>;

export interface Ok<T> {
  readonly ok: true;
  readonly value: T;
}

export interface Err<E> {
  readonly ok: false;
  readonly error: E;
}

/** Construct a success result. */
export function ok<T>(value: T): Ok<T> {
  return { ok: true, value };
}

/** Construct an error result. */
export function err<E>(error: E): Err<E> {
  return { ok: false, error };
}

/** Type guard: narrow a Result to its `Ok` branch. */
export function isOk<T, E>(result: Result<T, E>): result is Ok<T> {
  return result.ok;
}

/** Type guard: narrow a Result to its `Err` branch. */
export function isErr<T, E>(result: Result<T, E>): result is Err<E> {
  return !result.ok;
}

/**
 * Unwrap a Result, throwing on `Err`. Reserve for layers where the error
 * is genuinely unrecoverable; otherwise pattern-match `result.ok` and handle
 * both branches.
 *
 * @throws The wrapped error verbatim if it is an `Error`, or a new `Error`
 * wrapping the non-Error error value.
 */
export function unwrap<T, E>(result: Result<T, E>): T {
  if (result.ok) {
    return result.value;
  }

  if (result.error instanceof Error) {
    throw result.error;
  }

  throw new Error(`unwrap() on Err: ${String(result.error)}`);
}

/** Unwrap a Result, falling back to `fallback` on `Err`. */
export function unwrapOr<T, E>(result: Result<T, E>, fallback: T): T {
  return result.ok ? result.value : fallback;
}

/**
 * Unwrap a Result, computing the fallback from the error on `Err`. The
 * computed-fallback form keeps the error reason available for logging or
 * branching without forcing a `throw`.
 */
export function unwrapOrElse<T, E>(result: Result<T, E>, fallback: (error: E) => T): T {
  return result.ok ? result.value : fallback(result.error);
}

/** Map the success value of a Result, leaving `Err` untouched. */
export function map<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return result.ok ? ok(fn(result.value)) : result;
}

/** Map the error value of a Result, leaving `Ok` untouched. */
export function mapErr<T, E, F>(result: Result<T, E>, fn: (error: E) => F): Result<T, F> {
  return result.ok ? result : err(fn(result.error));
}

/** Chain Result-returning operations. Short-circuits on the first `Err`. */
export function andThen<T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, E>,
): Result<U, E> {
  return result.ok ? fn(result.value) : result;
}

/**
 * Collect a list of Results into a single Result of a list. Returns the
 * first `Err` encountered, or `Ok` of all values if every input is `Ok`.
 */
export function all<T, E>(results: ReadonlyArray<Result<T, E>>): Result<T[], E> {
  const values: T[] = [];
  for (const r of results) {
    if (!r.ok) {
      return r;
    }

    values.push(r.value);
  }

  return ok(values);
}

/**
 * Run a synchronous, possibly-throwing function and capture its outcome as
 * a Result. Anything thrown is wrapped via the supplied `mapError`, defaulting
 * to a cast through `Error` (non-Error throws become `Error(String(thrown))`).
 *
 * @example
 *   const r = fromThrowing(() => JSON.parse(input));
 *   if (!r.ok) console.warn('bad json', r.error);
 */
export function fromThrowing<T>(fn: () => T): Result<T>;
export function fromThrowing<T, E>(fn: () => T, mapError: (thrown: unknown) => E): Result<T, E>;
export function fromThrowing<T, E>(
  fn: () => T,
  mapError?: (thrown: unknown) => E,
): Result<T, Error | E> {
  try {
    return ok(fn());
  } catch (thrown) {
    if (mapError) {
      return err(mapError(thrown));
    }

    return err(thrown instanceof Error ? thrown : new Error(String(thrown)));
  }
}

/**
 * Await a promise and capture its outcome as a Result. Rejected promises
 * become `Err`; the rejection is normalised to `Error` (or remapped by the
 * caller).
 */
export async function fromPromise<T>(promise: PromiseLike<T>): Promise<Result<T>>;
export async function fromPromise<T, E>(
  promise: PromiseLike<T>,
  mapError: (thrown: unknown) => E,
): Promise<Result<T, E>>;
export async function fromPromise<T, E>(
  promise: PromiseLike<T>,
  mapError?: (thrown: unknown) => E,
): Promise<Result<T, Error | E>> {
  try {
    return ok(await promise);
  } catch (thrown) {
    if (mapError) {
      return err(mapError(thrown));
    }

    return err(thrown instanceof Error ? thrown : new Error(String(thrown)));
  }
}

/**
 * Namespace bundling every Result helper. Use this when importing one
 * symbol is cleaner than importing a dozen:
 *
 * @example
 *   import { Result } from '@wellmade/bedrock';
 *   const r = Result.fromThrowing(() => JSON.parse(input));
 *   if (Result.isOk(r)) use(r.value);
 *
 * The free functions remain individually exported for ergonomic
 * tree-shaking when only one is needed.
 */
// eslint-disable-next-line @typescript-eslint/no-redeclare -- Result is intentionally both a type (line 26) and a value namespace (TS pattern documented in CLAUDE.md)
export const Result = {
  ok,
  err,
  isOk,
  isErr,
  unwrap,
  unwrapOr,
  unwrapOrElse,
  map,
  mapErr,
  andThen,
  all,
  fromThrowing,
  fromPromise,
} as const;
