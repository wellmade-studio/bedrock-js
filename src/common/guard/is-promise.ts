/**
 * Returns `true` for thenable values (native promises and PromiseLike
 * implementations). Useful when an API accepts either a value or a promise
 * for it.
 */
export function isPromise<T = unknown>(value: unknown): value is PromiseLike<T> {
  return (
    value !== null &&
    (typeof value === 'object' || typeof value === 'function') &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}
