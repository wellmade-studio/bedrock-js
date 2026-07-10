import type { CompareFn } from './types.js';

/**
 * Combine several comparators into one. Each is consulted in order; the
 * first non-zero result wins. Use for multi-key sorts ("by name, then by
 * id").
 *
 * @example
 *   list.sort(thenCompare(byProperty('lastName'), byProperty('firstName')));
 */
export function thenCompare<T>(...comparators: ReadonlyArray<CompareFn<T>>): CompareFn<T> {
  return (a, b) => {
    for (const cmp of comparators) {
      const r = cmp(a, b);
      if (r !== 0) {
        return r;
      }
    }

    return 0;
  };
}

/**
 * Build a comparator that sorts by a derived key. The accessor may be a
 * property name or a function.
 *
 * @example
 *   list.sort(byProperty('age'));
 *   list.sort(byProperty(u => u.name.toLowerCase()));
 */
// oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- `K` constrains the key arg to `keyof T` at call sites; it's an inference/constraint anchor on this overload, not removable without loosening the public signature
export function byProperty<T, K extends keyof T>(key: K): CompareFn<T>;
export function byProperty<T, V>(getValue: (item: T) => V, compare?: CompareFn<V>): CompareFn<T>;
export function byProperty<T>(
  keyOrFn: keyof T | ((item: T) => unknown),
  compare?: CompareFn<unknown>,
): CompareFn<T> {
  const accessor = typeof keyOrFn === 'function' ? keyOrFn : (item: T) => item[keyOrFn] as unknown;
  const fallback: CompareFn<unknown> = (a, b) => {
    if (a === b) {
      return 0;
    }

    if (a === null || a === undefined) {
      return 1;
    }

    if (b === null || b === undefined) {
      return -1;
    }

    return a < b ? -1 : 1;
  };

  const cmp = compare ?? fallback;

  return (a, b) => cmp(accessor(a), accessor(b));
}
