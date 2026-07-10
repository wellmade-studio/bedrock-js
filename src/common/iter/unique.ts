/**
 * Return the unique elements of an iterable, preserving first-seen order.
 * Equality is by `Set` semantics (`===` plus the `-0`/`+0` quirk normalised
 * by `Set`).
 *
 * For object-identity-aware uniqueness on derived keys, see {@link uniqueBy}.
 */
export function unique<T>(values: Iterable<T>): T[] {
  return [...new Set(values)];
}

/**
 * Return the unique elements of an iterable based on a derived key.
 *
 * @example
 *   uniqueBy(users, u => u.id);
 */
export function uniqueBy<T>(values: Iterable<T>, getKey: (value: T) => unknown): T[] {
  const seen = new Set<unknown>();
  const out: T[] = [];
  for (const v of values) {
    const k = getKey(v);
    if (seen.has(k)) {
      continue;
    }

    seen.add(k);
    out.push(v);
  }

  return out;
}
