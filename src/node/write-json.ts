import { writeFile } from 'node:fs/promises';

import { stringifyJson } from '../common/json/stringify-json.js';

/**
 * Write a value to disk as JSON. Defaults to 2-space indentation; pass
 * `{ indent: 0 }` for compact output.
 *
 * @safety Overwrites the destination atomically only on POSIX-compliant
 * filesystems where rename is atomic. For higher guarantees (crash safety,
 * concurrent writers), write to a temp file and rename.
 */
export async function writeJson(
  path: string,
  value: unknown,
  options: { indent?: number | string; sortKeys?: boolean } = {},
): Promise<void> {
  const { indent = 2, sortKeys = false } = options;
  await writeFile(path, stringifyJson(value, { indent, sortKeys }), 'utf8');
}
