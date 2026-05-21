import { pojo } from './pojo.js';

/**
 * Build a new object containing every own enumerable key of `source`
 * *except* the ones in `keys`. The result's keys are preserved in
 * iteration order.
 *
 * @safety Returns a prototype-free object; do not rely on inherited
 * methods on the result.
 */
export function omit<T extends object, K extends keyof T>(
  source: T,
  keys: ReadonlyArray<K>,
): Omit<T, K> {
  const excluded = new Set<PropertyKey>(keys);
  const out = pojo<PropertyKey, unknown>();
  for (const key of Object.keys(source)) {
    if (!excluded.has(key)) out[key] = (source as Record<string, unknown>)[key];
  }
  return out as Omit<T, K>;
}
