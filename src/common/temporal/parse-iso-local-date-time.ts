import { formatValue } from '../format-value/format-value.js';
import { buildParser } from '../parser/_build-parser.js';

/**
 * Parse a *local date-time* (wall-clock; no time zone information) from an
 * ISO 8601 string. Returns the parsed components as a structured object —
 * not a `Date`, because a `Date` always carries a time-zone interpretation
 * that this format intentionally lacks.
 *
 * Use the returned struct to attach a time zone explicitly at the boundary
 * where the user's zone is known.
 *
 * @example
 *   parseIsoLocalDateTime('2024-03-15T12:00:00');
 *   //   { year: 2024, month: 3, day: 15, hour: 12, minute: 0, second: 0, millisecond: 0 }
 */
export const parseIsoLocalDateTime = buildParser(
  (input: unknown): LocalDateTime | null => {
    if (typeof input !== 'string') {
      return null;
    }

    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?$/.exec(input);
    if (match === null) {
      return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6]);
    const fractional = match[7];
    const millisecond =
      fractional === undefined ? 0 : Number(fractional.padEnd(3, '0').slice(0, 3));

    if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) {
      return null;
    }

    return { year, month, day, hour, minute, second, millisecond };
  },
  (input) => `expected ISO local date-time 'YYYY-MM-DDTHH:mm:ss', got ${formatValue(input)}`,
);

export interface LocalDateTime {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
  readonly millisecond: number;
}
