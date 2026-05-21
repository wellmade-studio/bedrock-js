import type { UnknownRecord } from '../types/types.js';

/**
 * Returns `true` only for "plain" objects — those produced by `{}`,
 * `Object.create(null)`, or `JSON.parse`. Rejects arrays, Maps, Sets,
 * Dates, class instances, and DOM nodes.
 *
 * Use this when about to iterate over keys safely; class instances may
 * have non-enumerable or inherited keys that you do not want to touch.
 */
export function isPlainObject(value: unknown): value is UnknownRecord {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}
