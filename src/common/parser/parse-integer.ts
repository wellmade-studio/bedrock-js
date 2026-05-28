import { formatValue } from '../format-value/format-value.js';
import type { Result } from '../result/result.js';
import { err, ok } from '../result/result.js';
import { ParseError } from './parse-error.js';
import { parseNumber } from './parse-number.js';

/**
 * Parse a string (or number) into a safe integer, optionally bounded by
 * `min` and `max` (inclusive). Returns `null` if the input is not an
 * integer or falls outside the range.
 *
 * "Safe" means within `Number.MIN_SAFE_INTEGER..Number.MAX_SAFE_INTEGER`;
 * beyond that range integer arithmetic loses precision. For arbitrary-
 * precision integers use {@link parseBigInt}.
 *
 * Common bounded-integer variants are options, not separate functions:
 * `{ min: 1 }` for positive integers, `{ min: 0 }` for unsigned integers,
 * `{ min, max }` for a fixed range.
 *
 * @example
 *   parseInteger('42');                       // 42
 *   parseInteger('42.5');                     // null
 *   parseInteger('-1', { min: 0 });           // null
 *   parseInteger('65535', { min: 1, max: 65535 }); // 65535
 */
export function parseInteger(input: unknown, options: ParseIntegerOptions = {}): number | null {
  const { max, min } = options;
  const n = parseNumber(input);
  if (n === null || !Number.isSafeInteger(n)) {
    return null;
  }

  if (min !== undefined && n < min) {
    return null;
  }

  if (max !== undefined && n > max) {
    return null;
  }

  return n;
}

parseInteger.result = (
  input: unknown,
  options: ParseIntegerOptions = {},
): Result<number, ParseError> => {
  const n = parseInteger(input, options);

  return n === null ? err(new ParseError(buildIntegerError(input, options))) : ok(n);
};

parseInteger.orThrow = (input: unknown, options: ParseIntegerOptions = {}): number => {
  const n = parseInteger(input, options);
  if (n === null) {
    throw new ParseError(buildIntegerError(input, options));
  }

  return n;
};

export interface ParseIntegerOptions {
  min?: number;
  max?: number;
}

function buildIntegerError(input: unknown, { max, min }: ParseIntegerOptions): string {
  const range =
    min !== undefined && max !== undefined
      ? ` in [${min}, ${max}]`
      : min !== undefined
        ? ` ≥ ${min}`
        : max !== undefined
          ? ` ≤ ${max}`
          : '';

  return `expected a safe integer${range}, got ${formatValue(input)}`;
}
