import { formatValue } from '../format-value/format-value.js';
import { buildParser } from '../parser/_build-parser.js';

/**
 * Parse an *instant in time* (a moment, with explicit time zone) from an
 * ISO 8601 string.
 *
 * Accepts:
 *  - `YYYY-MM-DDTHH:mm:ss(.sss)?Z`
 *  - `YYYY-MM-DDTHH:mm:ss(.sss)?±HH:mm`
 *
 * Rejects:
 *  - strings without a time-zone marker (use {@link parseIsoLocalDateTime}
 *    for "wall-clock" times);
 *  - date-only strings (use {@link parseIsoDate}).
 *
 * Returns a `Date` representing the same instant as the input.
 *
 * @example
 *   parseIsoInstant('2024-03-15T12:00:00Z')       // Date
 *   parseIsoInstant('2024-03-15T13:00:00+01:00')  // same instant
 *   parseIsoInstant('2024-03-15T12:00:00')        // null (no tz)
 */
export const parseIsoInstant = buildParser(
  (input: unknown): Date | null => {
    if (typeof input !== 'string') {
      return null;
    }

    // Require explicit Z or offset; reject offsets like `+1` or `+0100` (basic form).
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(input)) {
      return null;
    }

    const date = new Date(input);

    return Number.isNaN(date.getTime()) ? null : date;
  },
  (input) => `expected ISO instant 'YYYY-MM-DDTHH:mm:ss±HH:mm' or '…Z', got ${formatValue(input)}`,
);
