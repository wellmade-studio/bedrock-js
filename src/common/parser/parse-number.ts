import { formatValue } from '../format-value/format-value.js';
import { buildParser } from './_build-parser.js';

/**
 * Parse a string (or number) into a finite `number`. Returns `null` if the
 * input is not a finite numeric value.
 *
 * Rejects:
 *  - empty strings, whitespace-only strings;
 *  - `NaN`, `Infinity`, `-Infinity` (whether literal or computed);
 *  - non-numeric strings (does not silently coerce `'42abc'`);
 *  - the global `Number()` coercion of objects (`Number({})` would be `NaN`).
 *
 * Accepts standard decimal syntax, signed forms, and scientific notation.
 * For range-limited integers, use {@link parseInteger}.
 *
 * @example
 *   parseNumber('3.14');     // 3.14
 *   parseNumber('  42 ');    // 42  (whitespace trimmed)
 *   parseNumber('1e3');      // 1000
 *   parseNumber('Infinity'); // null  (loud about silent failure)
 *   parseNumber('');         // null
 */
export const parseNumber = buildParser(
  (input: unknown): number | null => {
    if (typeof input === 'number') {
      return Number.isFinite(input) ? input : null;
    }

    if (typeof input !== 'string') {
      return null;
    }

    const trimmed = input.trim();
    if (trimmed === '') {
      return null;
    }

    // Number() parses 'Infinity', so guard explicitly via Number.isFinite below.
    const n = Number(trimmed);

    return Number.isFinite(n) ? n : null;
  },
  (input) => `expected a finite number, got ${formatValue(input)}`,
);
