/**
 * `Array.sort`-compatible comparator. Negative means "a before b", positive
 * means "b before a", zero means "equal for sort purposes".
 */
export type CompareFn<T> = (a: T, b: T) => number;

/** Sort direction as ±1, so it composes via multiplication with a CompareFn result. */
export type SortDirection = 1 | -1;
export const ASCENDING: SortDirection = 1;
export const DESCENDING: SortDirection = -1;
