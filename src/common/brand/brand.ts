/**
 * Nominal typing helpers. TypeScript is structural, which means a `UserId`
 * declared as `type UserId = string` is interchangeable with any other
 * string. Brands attach a phantom tag that only this module can produce,
 * so the type system catches mix-ups (`UserId` vs `OrgId`) at compile time.
 *
 * The runtime representation is unchanged — a branded string *is* a string.
 * Use `brand` only at trust boundaries (parsers, constructors) so the rest
 * of the codebase can rely on the type.
 *
 * @safety The compiler cannot stop `value as UserId` casts; that escape
 * hatch defeats the protection. Project lint rules should ban `as Brand<…>`
 * outside the constructor that defines each branded type.
 */
declare const BRAND: unique symbol;

export type Brand<Base, Tag extends string> = Base & { readonly [BRAND]: Tag };

/**
 * Apply a brand to a base value. Intended for internal use by the
 * constructor that owns a branded type — wrap a validator around it so
 * invalid values cannot enter the type.
 *
 * @example
 *   export type UserId = Brand<string, 'UserId'>;
 *   export function asUserId(s: string): UserId | null {
 *     return /^u_[0-9a-z]+$/.test(s) ? brand<UserId>(s) : null;
 *   }
 */
export function brand<B extends Brand<unknown, string>>(value: BaseOf<B>): B {
  return value as B;
}

/** Extract the underlying primitive of a branded type. */
export type BaseOf<B> = B extends Brand<infer Base, string> ? Base : never;

/** Extract the tag string of a branded type. */
export type TagOf<B> = B extends Brand<unknown, infer Tag> ? Tag : never;
