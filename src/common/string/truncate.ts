import { invariant } from '../assert/assert.js';

/**
 * Truncate a string to at most `maxLength` characters, replacing the
 * removed segment with an ellipsis.
 *
 * @param value      Input string.
 * @param maxLength  Maximum length of the result, including the ellipsis.
 *                   Must be at least `ellipsis.length + 1`.
 * @param options.position  `'end'` (default), `'start'`, or `'middle'`.
 * @param options.ellipsis  Replacement segment (default `'…'`).
 *
 * @example
 *   truncate('hello world', 8);                            // 'hello w…'
 *   truncate('hello world', 8, { position: 'start' });     // '…o world'
 *   truncate('hello world', 8, { position: 'middle' });    // 'hel…rld'
 *
 * @safety Counts UTF-16 code units, not grapheme clusters; an emoji in
 * `value` can occupy 2 code units and may be split. Acceptable for UI
 * truncation; not safe for slicing input you will later reassemble.
 */
export function truncate(value: string, maxLength: number, options: TruncateOptions = {}): string {
  const ellipsis = options.ellipsis ?? '…';
  const position = options.position ?? 'end';
  invariant(maxLength >= ellipsis.length + 1, 'maxLength must leave room for the ellipsis');

  if (value.length <= maxLength) {
    return value;
  }

  const room = maxLength - ellipsis.length;

  if (position === 'end') {
    return value.slice(0, room) + ellipsis;
  }

  if (position === 'start') {
    return ellipsis + value.slice(-room);
  }

  // middle
  const head = Math.ceil(room / 2);
  const tail = room - head;

  return value.slice(0, head) + ellipsis + (tail > 0 ? value.slice(-tail) : '');
}

export interface TruncateOptions {
  position?: 'end' | 'start' | 'middle';
  ellipsis?: string;
}
