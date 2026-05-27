import { describe, expect, test } from 'vitest';

import { ValidationError } from '../validator/validator.js';
import { HttpDecodeError, HttpError, NetworkError } from './errors.js';
import { fetchJson } from './fetch-json.js';

function jsonResponse(body: unknown, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
  });
}

describe('fetchJson', () => {
  test('returns Ok with parsed body', async () => {
    const r = await fetchJson('https://example.invalid/api', {
      fetch: async () => jsonResponse({ ok: 1 }),
    });
    expect(r).toEqual({ ok: true, value: { ok: 1 } });
  });

  test('returns HttpError on non-2xx', async () => {
    const r = await fetchJson('https://example.invalid/api', {
      fetch: async () => new Response('nope', { status: 503, statusText: 'Service Unavailable' }),
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toBeInstanceOf(HttpError);
      expect((r.error as HttpError).status).toBe(503);
    }
  });

  test('returns NetworkError when fetch throws', async () => {
    const r = await fetchJson('https://example.invalid/api', {
      fetch: async () => {
        throw new Error('boom');
      },
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBeInstanceOf(NetworkError);
  });

  test('returns HttpDecodeError on bad JSON', async () => {
    const r = await fetchJson('https://example.invalid/api', {
      fetch: async () =>
        new Response('not json', { headers: { 'content-type': 'application/json' } }),
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBeInstanceOf(HttpDecodeError);
  });

  test('validates body with schema', async () => {
    const schema = {
      parse(input: unknown) {
        if (
          typeof input === 'object' &&
          input !== null &&
          'n' in input &&
          typeof (input as { n: unknown }).n === 'number'
        ) {
          return { ok: true as const, value: { n: (input as { n: number }).n } };
        }
        return { ok: false as const, error: new ValidationError('bad shape') };
      },
    };
    const ok = await fetchJson('https://x', {
      schema,
      fetch: async () => jsonResponse({ n: 3 }),
    });
    expect(ok).toEqual({ ok: true, value: { n: 3 } });
    const bad = await fetchJson('https://x', {
      schema,
      fetch: async () => jsonResponse({ n: 'x' }),
    });
    expect(bad.ok).toBe(false);
  });
});
