import { pojo } from './pojo.js';

/**
 * Build an immutable, prototype-free dictionary. Equivalent to `pojo` +
 * `Object.freeze`. Use for compile-time lookup tables that should never
 * be modified at runtime.
 *
 * @example
 *   const HTTP_STATUS = frozenDictionary({ ok: 200, notFound: 404 });
 *   HTTP_STATUS.ok = 201;  // throws in strict mode, silently ignored otherwise
 */
export function frozenDictionary<K extends PropertyKey, V>(
  entries: Readonly<Record<K, V>>,
): Readonly<Record<K, V>> {
  return Object.freeze(pojo(entries));
}
