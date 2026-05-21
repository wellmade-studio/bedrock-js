/**
 * Error raised by bedrock parsers when an input cannot be parsed.
 *
 * Parsers expose three call styles:
 *   - `parseX(input)` returns `T | null` — ergonomic default.
 *   - `parseX.result(input)` returns `Result<T, ParseError>` — when the
 *     caller needs the reason.
 *   - `parseX.orThrow(input)` returns `T` and throws `ParseError` on
 *     failure — for trusted inputs and one-off scripts.
 */
export class ParseError extends Error {
  override readonly name = 'ParseError';

  constructor(message: string) {
    super(message);
  }
}
