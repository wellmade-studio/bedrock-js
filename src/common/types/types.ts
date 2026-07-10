/**
 * Curated utility types. Each is named for the *intent* it expresses, not
 * the type-system mechanics, so call sites read clearly.
 *
 * Native equivalents are preferred where they exist (`Partial`, `Required`,
 * `Pick`, `Omit`, `Readonly`, `Awaited`). Types here exist because the
 * built-ins miss the precise variant we want most often.
 */

/** `T` or a promise that resolves to `T`. */
export type MaybePromise<T> = T | Promise<T>;

/** `T` or an array of `T`. Pairs with {@link toArray}. */
export type MaybeArray<T> = T | T[];

/** `null | undefined`. */
export type Nullish = null | undefined;

/**
 * Exclude `null` and `undefined` from `T`. Native `NonNullable` alias, but
 *  the explicit name reads better at call sites.
 */
export type NonNullish<T> = Exclude<T, null | undefined>;

/** A tuple guaranteed to contain at least one element. */
export type NonEmptyArray<T> = [T, ...T[]];

/** Readonly variant of {@link NonEmptyArray}. */
export type ReadonlyNonEmptyArray<T> = readonly [T, ...T[]];

/** Mark some keys of `T` as optional (rest unchanged). */
export type PartialByKey<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

/** Mark some keys of `T` as required (rest unchanged). */
export type RequiredByKey<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

/**
 * Compile-time equality test. Resolves to `true` if `A` and `B` are
 *  mutually assignable. Use with `expectTypeOf` in tests.
 */
// The inner `<T>`s are the load-bearing anchor of the conditional-type
// equality trick; single-use is by construction. Block-disable because the
// declaration wraps across lines (a line-scoped directive can't stay attached).
/* oxlint-disable typescript/no-unnecessary-type-parameters */
export type Equals<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
/* oxlint-enable typescript/no-unnecessary-type-parameters */

/** Element type of an array or readonly array. */
export type ArrayElement<A extends readonly unknown[]> =
  A extends ReadonlyArray<infer E> ? E : never;

/** Value type of a record. */
export type ValueOf<T> = T[keyof T];

/** Plain record with unknown values — safer default than `Record<string, any>`. */
export type UnknownRecord = Record<PropertyKey, unknown>;

/** Any function. Prefer specific signatures; this is a last-resort escape hatch. */
export type AnyFunction = (...args: never[]) => unknown;

/** Any constructor. Prefer specific signatures. */
export type AnyConstructor = abstract new (...args: never[]) => unknown;

/** JSON values. */
export type JsonPrimitive = string | number | boolean | null;
export type JsonArray = JsonValue[];
export type JsonObject = { [key: string]: JsonValue };
export type JsonValue = JsonPrimitive | JsonObject | JsonArray;

/** Readonly variants of the JSON types. */
export type ReadonlyJsonArray = readonly ReadonlyJsonValue[];
export type ReadonlyJsonObject = { readonly [key: string]: ReadonlyJsonValue };
export type ReadonlyJsonValue = JsonPrimitive | ReadonlyJsonObject | ReadonlyJsonArray;
