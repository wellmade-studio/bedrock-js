import { removeDiacritics } from './remove-diacritics.js';

/**
 * Normalise a string into a lookup-friendly keyword: lowercased, accent-free,
 * with non-alphanumeric runs collapsed to a single separator. Useful for
 * search indexes, identifiers, and slugs.
 *
 * @param value      Input string.
 * @param separator  Replacement for non-alphanumeric runs (default `'_'`).
 *                   Trimmed from start and end.
 *
 * @example
 *   normalizeKeyword('Crème Brûlée!'); // 'creme_brulee'
 *   normalizeKeyword('hello   world', '-'); // 'hello-world'
 */
export function normalizeKeyword(value: string, separator = '_'): string {
  return removeDiacritics(value)
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, separator)
    .replaceAll(new RegExp(`^${escape(separator)}|${escape(separator)}$`, 'g'), '');
}

function escape(s: string): string {
  return s.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
