/**
 * Throw an error as an *expression*. Useful in conditional / default
 * positions where a `throw` statement would not parse.
 *
 * @example
 *   const port = parseInteger(process.env.PORT) ?? throwError(new Error('PORT required'));
 *   const value = condition ? compute() : throwError('not allowed');
 *
 * @param error  An `Error` instance, or a string (auto-wrapped in `Error`).
 */
export function throwError(error: Error | string): never {
  throw typeof error === 'string' ? new Error(error) : error;
}
