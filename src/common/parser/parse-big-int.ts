import { formatValue } from '../format-value/format-value.js';
import { buildParser } from './_build-parser.js';

/**
 * Parse a value into a `bigint`. Returns `null` for anything that is not
 * an integer.
 *
 * Accepts:
 *  - existing `bigint` values (pass-through);
 *  - `number` values that are safe integers — non-integral or out-of-safe-
 *    range numbers are rejected because the conversion would be lossy;
 *  - decimal-only strings matching `/^-?\d+$/`, optionally with surrounding
 *    whitespace.
 *
 * Scientific notation, fractional points, and non-decimal bases are
 * rejected. To accept floats, parse with {@link parseNumber} first and
 * construct a `bigint` explicitly when you are sure the value is integral.
 */
export const parseBigInt = buildParser(
  (input: unknown): bigint | null => {
    if (typeof input === 'bigint') {
      return input;
    }

    if (typeof input === 'number') {
      return Number.isSafeInteger(input) ? BigInt(input) : null;
    }

    if (typeof input !== 'string') {
      return null;
    }

    const trimmed = input.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return null;
    }

    try {
      return BigInt(trimmed);
    } catch {
      return null;
    }
  },
  (input) => `expected a bigint-compatible value, got ${formatValue(input)}`,
);
