import { describe, expect, test } from 'vitest';

import { envSchema } from './env-schema.js';

describe('envSchema', () => {
  test('parses each kind and applies defaults', () => {
    const r = envSchema(
      {
        PORT: { kind: 'integer', min: 1, max: 65535, default: 3000 },
        DATABASE_URL: { kind: 'string', required: true },
        LOG_LEVEL: { kind: 'enum', values: ['debug', 'info', 'warn', 'error'] as const },
        FEATURE_X: { kind: 'boolean', default: false },
      },
      {
        PORT: '8080',
        DATABASE_URL: 'postgres://localhost',
        LOG_LEVEL: 'info',
        // FEATURE_X omitted → uses default
      },
    );
    expect(r).toEqual({
      ok: true,
      value: {
        PORT: 8080,
        DATABASE_URL: 'postgres://localhost',
        LOG_LEVEL: 'info',
        FEATURE_X: false,
      },
    });
  });

  test('aggregates issues', () => {
    const r = envSchema(
      {
        PORT: { kind: 'integer', min: 1, max: 65535 },
        REQUIRED_VAR: { kind: 'string', required: true },
        LOG: { kind: 'enum', values: ['a', 'b'] as const },
      },
      { PORT: 'abc', LOG: 'unknown' },
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.issues).toHaveLength(3);
      expect(r.error.issues.map((i) => i.path[0])).toEqual(['PORT', 'REQUIRED_VAR', 'LOG']);
    }
  });

  test('respects bounds', () => {
    const r = envSchema(
      { PORT: { kind: 'integer', min: 1024, max: 65535 } },
      { PORT: '80' },
    );
    expect(r.ok).toBe(false);
  });
});
