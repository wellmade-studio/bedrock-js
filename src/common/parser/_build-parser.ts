import type { Result } from '../result/result.js';
import { err, ok } from '../result/result.js';
import { ParseError } from './parse-error.js';

/**
 * The shape every bedrock parser conforms to. Callers pick the style that
 * matches their needs:
 *
 *   - `parseX(input)` — `T | null`. The ergonomic default; one-line guard.
 *   - `parseX.result(input)` — `Result<T, ParseError>` with the failure
 *     reason attached.
 *   - `parseX.orThrow(input)` — `T`; throws `ParseError` on failure. For
 *     trusted inputs, one-off scripts, and call sites where a thrown error
 *     is the safest signal.
 *
 * @safety All three styles consult the *same* underlying parser, so they
 * agree on what counts as valid. Do not add bespoke validation on top of
 * one style and not the others.
 */
export interface Parser<Input extends readonly unknown[], Output> {
  (...input: Input): Output | null;
  /** Parse, returning a Result with the failure reason. */
  result: (...input: Input) => Result<Output, ParseError>;
  /** Parse, throwing `ParseError` on failure. */
  orThrow: (...input: Input) => Output;
}

/**
 * Wire up a Parser from a function returning `T | null` plus an error-message
 * factory. The factory only runs on the failure path, so it can be expensive
 * without affecting the happy path.
 */
export function buildParser<Input extends readonly unknown[], Output>(
  parse: (...input: Input) => Output | null,
  buildError: (...input: Input) => string,
): Parser<Input, Output> {
  const fn = ((...input: Input) => parse(...input)) as Parser<Input, Output>;

  fn.result = (...input: Input) => {
    const out = parse(...input);

    return out === null ? err(new ParseError(buildError(...input))) : ok(out);
  };

  fn.orThrow = (...input: Input) => {
    const out = parse(...input);
    if (out === null) {
      throw new ParseError(buildError(...input));
    }

    return out;
  };

  return fn;
}
