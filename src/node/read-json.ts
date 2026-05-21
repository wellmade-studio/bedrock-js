import { readFile } from 'node:fs/promises';

import { parseJson } from '../common/json/parse-json.js';
import { err, ok, type Result } from '../common/result/result.js';
import type { JsonValue } from '../common/types/types.js';
import type { Validator, ValidationError } from '../common/validator/validator.js';
import { isNodeError } from './is-node-error.js';

/**
 * Read a JSON file from disk, parse it, and (optionally) validate the
 * shape. Returns a Result so the caller sees every failure kind in the
 * type:
 *  - `NotFoundError` — file does not exist
 *  - `SyntaxError` — file is not valid JSON
 *  - `ValidationError` — schema mismatch
 *  - `Error` — any other I/O failure (permission denied, EIO, …)
 *
 * Use {@link readJsonIfExists} when "missing file" is normal.
 */
export async function readJson<T = JsonValue>(
  path: string,
  options: { schema?: Validator<T> } = {},
): Promise<Result<T, ReadJsonError>> {
  let raw: string;
  try {
    raw = await readFile(path, 'utf8');
  } catch (e) {
    if (isNodeError(e) && e.code === 'ENOENT') {
      return err(new NotFoundError(`file not found: ${path}`, { cause: e }));
    }
    return err(e instanceof Error ? e : new Error(String(e)));
  }

  const parsed = parseJson.result(raw);
  if (!parsed.ok) return parsed;
  if (options.schema) return options.schema.parse(parsed.value);
  return ok(parsed.value as T);
}

/**
 * Read a JSON file, returning `Ok(null)` if the file does not exist.
 * Other I/O failures still bubble as `Err`.
 */
export async function readJsonIfExists<T = JsonValue>(
  path: string,
  options: { schema?: Validator<T> } = {},
): Promise<Result<T | null, Exclude<ReadJsonError, NotFoundError>>> {
  const r = await readJson<T>(path, options);
  if (r.ok) return ok(r.value);
  if (r.error instanceof NotFoundError) return ok(null);
  return r as Result<T | null, Exclude<ReadJsonError, NotFoundError>>;
}

export class NotFoundError extends Error {
  override readonly name = 'NotFoundError';
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
  }
}

export type ReadJsonError = NotFoundError | SyntaxError | ValidationError | Error;
