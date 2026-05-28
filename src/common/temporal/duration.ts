import { frozenDictionary } from '../object/frozen-dictionary.js';

/**
 * A duration expressed as a sum of unit components. Components can be
 * negative; bedrock does not normalise (60 seconds is *not* rewritten to
 * 1 minute) — call {@link durationToMilliseconds} or
 * {@link millisecondsToDuration} when you need a canonical form.
 *
 * Months and years are intentionally excluded: they vary in length and
 * cannot be converted to milliseconds without anchoring to a date. For
 * calendar-aware arithmetic, work with a date library at the call site.
 */
export interface Duration {
  readonly weeks?: number;
  readonly days?: number;
  readonly hours?: number;
  readonly minutes?: number;
  readonly seconds?: number;
  readonly milliseconds?: number;
}

/** Milliseconds per unit, for converting Durations to a single scalar. */
export const MS_PER_UNIT = frozenDictionary({
  milliseconds: 1,
  seconds: 1000,
  minutes: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
  weeks: 604_800_000,
});

/** Sum a Duration's components into a single millisecond count. */
export function durationToMilliseconds(d: Duration): number {
  let ms = 0;
  for (const [unit, factor] of Object.entries(MS_PER_UNIT) as Array<[keyof Duration, number]>) {
    const v = d[unit];
    if (v !== undefined) {
      ms += v * factor;
    }
  }

  return ms;
}

/**
 * Break a millisecond count into a canonical Duration of weeks, days,
 * hours, minutes, seconds, and milliseconds. The result is exact for
 * any integer millisecond count within the safe integer range.
 */
export function millisecondsToDuration(ms: number): Required<Duration> {
  const sign = ms < 0 ? -1 : 1;
  let rest = Math.abs(ms);
  const weeks = Math.trunc(rest / MS_PER_UNIT.weeks);
  rest -= weeks * MS_PER_UNIT.weeks;
  const days = Math.trunc(rest / MS_PER_UNIT.days);
  rest -= days * MS_PER_UNIT.days;
  const hours = Math.trunc(rest / MS_PER_UNIT.hours);
  rest -= hours * MS_PER_UNIT.hours;
  const minutes = Math.trunc(rest / MS_PER_UNIT.minutes);
  rest -= minutes * MS_PER_UNIT.minutes;
  const seconds = Math.trunc(rest / MS_PER_UNIT.seconds);
  rest -= seconds * MS_PER_UNIT.seconds;
  // Multiplying 0 by a negative sign produces -0; normalise to +0 so the
  // result round-trips through equality and JSON without surprises.
  const apply = (n: number): number => (n === 0 ? 0 : n * sign);

  return {
    weeks: apply(weeks),
    days: apply(days),
    hours: apply(hours),
    minutes: apply(minutes),
    seconds: apply(seconds),
    milliseconds: apply(rest),
  };
}
