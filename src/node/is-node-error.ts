/**
 * Type-guard for Node's `ErrnoException` shape (errors thrown by `fs`,
 * `net`, `child_process`, etc.). The `code` property — `'ENOENT'`,
 * `'EACCES'`, … — is what callers usually want to branch on.
 *
 * @example
 *   try { await readFile(path); }
 *   catch (e) {
 *     if (isNodeError(e) && e.code === 'ENOENT') return null;
 *     throw e;
 *   }
 */
export function isNodeError(
  value: unknown,
): value is NodeJS.ErrnoException {
  return value instanceof Error && typeof (value as { code?: unknown }).code === 'string';
}
