/**
 * Returns `true` if `value` is `null` or `undefined`.
 *
 * For single-purpose checks against just one of the two, prefer the native
 * `=== null` / `=== undefined`: it is one token shorter, reads more clearly
 * to readers (and LLMs) and produces the same narrowing.
 */
export function isNullish(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}
