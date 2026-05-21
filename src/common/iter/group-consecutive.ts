import { EMPTY_ARRAY } from '../object/empty.js';

/**
 * Group *consecutive* equal elements into sub-arrays. Order is preserved.
 * Non-consecutive equal elements end up in separate groups — this is the
 * key distinction from `groupBy`.
 *
 * @example
 *   groupConsecutive([1, 1, 2, 3, 3, 1]); // [[1,1],[2],[3,3],[1]]
 */
export function groupConsecutive<T>(
  values: Iterable<T>,
  isSame: (a: T, b: T) => boolean = Object.is,
): T[][] {
  const it = values[Symbol.iterator]();
  let cursor = it.next();
  if (cursor.done) return EMPTY_ARRAY as T[][];

  const groups: T[][] = [[cursor.value]];
  let current = groups[0]!;
  let last = cursor.value;

  cursor = it.next();
  while (!cursor.done) {
    if (isSame(last, cursor.value)) {
      current.push(cursor.value);
    } else {
      current = [cursor.value];
      groups.push(current);
    }
    last = cursor.value;
    cursor = it.next();
  }
  return groups;
}
