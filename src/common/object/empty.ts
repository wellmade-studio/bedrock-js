/**
 * Frozen singletons to return from "no results" code paths without
 * allocating a fresh array/object on every call. The `Readonly` typings
 * propagate to call sites so accidental mutation is a compile error.
 *
 * @example
 *   function lookup(): readonly Item[] {
 *     return cached ?? EMPTY_ARRAY;
 *   }
 */
export const EMPTY_ARRAY: readonly never[] = Object.freeze([]);

export const EMPTY_OBJECT: Readonly<Record<PropertyKey, never>> = Object.freeze(
  Object.create(null) as Record<PropertyKey, never>,
);
