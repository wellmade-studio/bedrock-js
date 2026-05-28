import { pojo } from './pojo.js';

/**
 * Map every value of a record through `fn`, preserving keys.
 *
 * @example
 *   mapValues({ a: 1, b: 2 }, n => n * 2);  // { a: 2, b: 4 }
 */
export function mapValues<K extends PropertyKey, In, Out>(
  source: Readonly<Record<K, In>>,
  fn: (value: In, key: K) => Out,
): Record<K, Out> {
  const out = pojo<K, Out>();
  for (const key of Object.keys(source) as K[]) {
    out[key] = fn(source[key], key);
  }

  return out;
}
