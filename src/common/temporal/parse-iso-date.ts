import { formatValue } from '../format-value/format-value.js';
import { buildParser } from '../parser/_build-parser.js';

/**
 * Parse a calendar date (no time, no time zone) from an ISO 8601 string.
 * Returns a `Date` anchored at midnight UTC of the given day; the caller
 * is responsible for treating it as a calendar date rather than an instant.
 *
 * Accepts only the canonical extended form `YYYY-MM-DD`. Rejects:
 *  - any time portion (`'2024-01-01T00:00:00Z'` is rejected; use
 *    {@link parseIsoInstant} or {@link parseIsoLocalDateTime} instead);
 *  - basic form `YYYYMMDD`;
 *  - calendar-invalid dates like `2024-02-30`.
 *
 * @example
 *   parseIsoDate('2024-03-15');     // Date object at 2024-03-15T00:00:00Z
 *   parseIsoDate('2024-13-01');     // null
 *   parseIsoDate('2024-03-15T00:00:00Z'); // null
 */
export const parseIsoDate = buildParser(
  (input: unknown): Date | null => {
    if (typeof input !== 'string') {
      return null;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
    if (match === null) {
      return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    // Round-trip check: catches calendar-invalid dates that Date silently rolls over.
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return date;
  },
  (input) => `expected ISO date 'YYYY-MM-DD', got ${formatValue(input)}`,
);
