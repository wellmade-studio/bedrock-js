import { pojo } from './pojo.js';

/**
 * Build a new object containing only the given keys from `source`. Keys
 * that are absent from `source` are skipped (the result will not contain
 * `undefined` placeholders).
 *
 * @safety Returns a prototype-free object; do not rely on inherited
 * methods on the result.
 */
export function pick<T extends object, K extends keyof T>(
  source: T,
  keys: readonly K[],
): Pick<T, K> {
  const out = pojo<K, T[K]>();
  for (const key of keys) {
    if (key in source) {
      out[key] = source[key];
    }
  }

  return out as Pick<T, K>;
}
