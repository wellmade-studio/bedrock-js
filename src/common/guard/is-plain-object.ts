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
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  // Object.getPrototypeOf returns `any` — the unsafe-assignment here is
  // intrinsic to JS prototype inspection. This is a type-guard boundary.
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- prototype inspection is unavoidably untyped
  const proto = Object.getPrototypeOf(value);

  return proto === null || proto === Object.prototype;
}
