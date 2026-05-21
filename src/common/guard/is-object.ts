/**
 * Returns `true` for any non-null value of type `'object'` *or* `'function'`.
 * Includes arrays, Maps, Sets, Dates, class instances, DOM nodes, and
 * functions (which are technically callable objects).
 *
 * For "is this a plain dictionary?" use {@link isPlainObject} instead.
 */
export function isObject(value: unknown): value is object {
  return (typeof value === 'object' && value !== null) || typeof value === 'function';
}
