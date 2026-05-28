import { compareStrings } from '../compare/primitives.js';

/**
 * Serialise a value as JSON. Thin convenience over `JSON.stringify` with
 * two opinionated additions:
 *
 *  - `sortKeys` produces deterministic output (useful for snapshots,
 *    cache keys, and content hashes).
 *  - `indent` accepts either a number of spaces or a string, matching
 *    the native API.
 *
 * @throws TypeError if the value contains a cycle or a non-JSON type
 * (Date, Map, Set, bigint) without a `toJSON` method.
 */
export function stringifyJson(value: unknown, options: StringifyJsonOptions = {}): string {
  const { indent, sortKeys = false } = options;
  if (!sortKeys) {
    return JSON.stringify(value, null, indent);
  }

  const cmp = compareStrings();
  const replacer = (_key: string, val: unknown): unknown => {
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      return Object.fromEntries(
        Object.entries(val as Record<string, unknown>).sort(([a], [b]) => cmp(a, b)),
      );
    }

    return val;
  };

  return JSON.stringify(value, replacer, indent);
}

export interface StringifyJsonOptions {
  sortKeys?: boolean;
  indent?: number | string;
}
