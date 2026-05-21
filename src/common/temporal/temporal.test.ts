import { describe, expect, test } from 'vitest';

import { durationToMilliseconds, millisecondsToDuration } from './duration.js';
import { parseIsoDate } from './parse-iso-date.js';
import { parseIsoInstant } from './parse-iso-instant.js';
import { parseIsoLocalDateTime } from './parse-iso-local-date-time.js';

describe('parseIsoDate', () => {
  test('accepts canonical form', () => {
    const d = parseIsoDate('2024-03-15');
    expect(d).toBeInstanceOf(Date);
    expect(d?.toISOString()).toBe('2024-03-15T00:00:00.000Z');
  });
  test('rejects with time component or bad format', () => {
    expect(parseIsoDate('2024-03-15T00:00:00Z')).toBeNull();
    expect(parseIsoDate('20240315')).toBeNull();
    expect(parseIsoDate('not a date')).toBeNull();
  });
  test('rejects calendar-invalid dates', () => {
    expect(parseIsoDate('2024-02-30')).toBeNull();
    expect(parseIsoDate('2024-13-01')).toBeNull();
  });
});

describe('parseIsoInstant', () => {
  test('accepts Z and offset forms', () => {
    expect(parseIsoInstant('2024-03-15T12:00:00Z')?.toISOString()).toBe('2024-03-15T12:00:00.000Z');
    expect(parseIsoInstant('2024-03-15T13:00:00+01:00')?.toISOString()).toBe(
      '2024-03-15T12:00:00.000Z',
    );
  });
  test('rejects missing tz', () => {
    expect(parseIsoInstant('2024-03-15T12:00:00')).toBeNull();
  });
  test('rejects date-only', () => {
    expect(parseIsoInstant('2024-03-15')).toBeNull();
  });
});

describe('parseIsoLocalDateTime', () => {
  test('parses to struct', () => {
    expect(parseIsoLocalDateTime('2024-03-15T12:34:56.789')).toEqual({
      year: 2024,
      month: 3,
      day: 15,
      hour: 12,
      minute: 34,
      second: 56,
      millisecond: 789,
    });
  });
  test('rejects strings with tz', () => {
    expect(parseIsoLocalDateTime('2024-03-15T12:00:00Z')).toBeNull();
  });
  test('rejects out-of-range components', () => {
    expect(parseIsoLocalDateTime('2024-13-01T00:00:00')).toBeNull();
    expect(parseIsoLocalDateTime('2024-03-15T25:00:00')).toBeNull();
  });
});

describe('durations', () => {
  test('round-trip', () => {
    const ms = durationToMilliseconds({ hours: 2, minutes: 30, seconds: 15 });
    expect(ms).toBe(2 * 3_600_000 + 30 * 60_000 + 15 * 1_000);

    const back = millisecondsToDuration(ms);
    expect(back).toEqual({
      weeks: 0,
      days: 0,
      hours: 2,
      minutes: 30,
      seconds: 15,
      milliseconds: 0,
    });
  });
  test('handles negative durations', () => {
    expect(millisecondsToDuration(-90_000)).toEqual({
      weeks: 0,
      days: 0,
      hours: 0,
      minutes: -1,
      seconds: -30,
      milliseconds: 0,
    });
  });
});
