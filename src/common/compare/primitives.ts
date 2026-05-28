import type { CompareFn, SortDirection } from './types.js';
import { ASCENDING } from './types.js';

/**
 * Compare two numbers. Returns a value with the same sign as `a - b`,
 * multiplied by `direction` so descending sort is a parameter rather
 * than a wrapper.
 */
export function compareNumbers(direction: SortDirection = ASCENDING): CompareFn<number> {
  return (a, b) => (a - b) * direction;
}

/**
 * Compare two bigints. The result is clamped to `{-1, 0, 1}` — subtracting
 * two large bigints can exceed `Number` precision, so the comparator
 * returns a normalised tri-state.
 */
export function compareBigInts(direction: SortDirection = ASCENDING): CompareFn<bigint> {
  return (a, b) => (a === b ? 0 : a < b ? -1 : 1) * direction;
}

/** Compare two Date objects by timestamp. */
export function compareDates(direction: SortDirection = ASCENDING): CompareFn<Date> {
  return (a, b) => (a.getTime() - b.getTime()) * direction;
}

/**
 * Compare two strings byte-for-byte (NOT locale-aware). Use when you need
 * a deterministic, stable order regardless of platform locale — sorting
 * keys, sorting identifiers, building checksums.
 *
 * For user-visible strings, prefer {@link compareStringsLocalized}.
 */
export function compareStrings(direction: SortDirection = ASCENDING): CompareFn<string> {
  return (a, b) => (a < b ? -1 : a > b ? 1 : 0) * direction;
}

/**
 * Compare two strings using `Intl.Collator`. Locale-aware and tuneable
 * (case sensitivity, diacritic sensitivity, numeric ordering). Build once
 * and reuse the returned function; `Intl.Collator` construction is the
 * costly part.
 */
export function compareStringsLocalized(
  locales?: string | readonly string[],
  options?: Intl.CollatorOptions,
  direction: SortDirection = ASCENDING,
): CompareFn<string> {
  const collator = new Intl.Collator(locales as string | string[] | undefined, options);

  return (a, b) => collator.compare(a, b) * direction;
}
