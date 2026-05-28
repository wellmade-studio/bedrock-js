import type { CompareFn } from './types.js';

/**
 * Wrap a comparator so nullish values sort *first*. The inner comparator
 * is only consulted when both values are non-nullish.
 *
 * Note: `Array.prototype.sort` always moves `undefined` elements to the end
 * before calling the comparator (per ECMAScript spec). This wrapper can
 * therefore only control the placement of `null`; `undefined` will still
 * land at the end of an in-place sort.
 */
export function nullishFirst<T>(inner: CompareFn<T>): CompareFn<T | null | undefined> {
  return (a, b) => {
    if (a === null || a === undefined) {
      return b === null || b === undefined ? 0 : -1;
    }

    if (b === null || b === undefined) {
      return 1;
    }

    return inner(a, b);
  };
}

/** Wrap a comparator so nullish values sort *last*. */
export function nullishLast<T>(inner: CompareFn<T>): CompareFn<T | null | undefined> {
  return (a, b) => {
    if (a === null || a === undefined) {
      return b === null || b === undefined ? 0 : 1;
    }

    if (b === null || b === undefined) {
      return -1;
    }

    return inner(a, b);
  };
}
