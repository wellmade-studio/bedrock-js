/**
 * Type-guard: a non-empty string. Common enough to deserve a name.
 * Whitespace-only strings *are* considered non-empty — trim first if you
 * meant otherwise.
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}
