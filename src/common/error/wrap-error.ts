import { formatValue } from '../format-value/format-value.js';

/**
 * Coerce any thrown value to an `Error`. Catch blocks receive `unknown`,
 * and the value might be a string, a number, an object, or `null` — never
 * trust it. Use `wrapError` to get a consistent Error shape for logging
 * and rethrowing.
 *
 * If the value is already an `Error`, it is returned untouched. Anything
 * else is wrapped in a new `Error` with the original value preserved as the
 * `cause`, and the message includes a short inspection of what was thrown.
 *
 * @example
 *   try { await risky(); }
 *   catch (e) { logger.error('risky failed', wrapError(e)); }
 */
export function wrapError(thrown: unknown): Error {
  if (thrown instanceof Error) {
    return thrown;
  }

  const err = new Error(`non-error thrown: ${formatValue(thrown)}`);
  // ES2022 `cause` — preserves the original value for forensic inspection.
  (err as { cause?: unknown }).cause = thrown;

  return err;
}
