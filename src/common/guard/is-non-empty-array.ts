import type { NonEmptyArray } from '../types/types.js';

/**
 * Type-guard for non-empty arrays. After the check, `arr[0]` is typed as
 * `T` rather than `T | undefined`, which matters when
 * `noUncheckedIndexedAccess` is on.
 */
export function isNonEmptyArray<T>(value: readonly T[]): value is NonEmptyArray<T> {
  return value.length > 0;
}
