/**
 * Escape every character that has a special meaning in a regular
 * expression, returning a string safe to embed in a `RegExp` source.
 *
 * @example
 *   const needle = escapeForRegExp(userInput);
 *   new RegExp(`^${needle}$`).test(target);
 */
export function escapeForRegExp(value: string): string {
  // The hyphen is escaped as \x2d so the result is safe inside a character
  // class without further treatment.
  return value.replaceAll(/[\\^$.*+?()[\]{}|/-]/g, (c) => (c === '-' ? '\\x2d' : `\\${c}`));
}
