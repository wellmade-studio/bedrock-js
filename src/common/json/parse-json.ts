import type { Result } from '../result/result.js';
import { err, ok } from '../result/result.js';
import type { JsonValue } from '../types/types.js';
import type { ValidationError, Validator } from '../validator/validator.js';

/**
 * Parse a JSON string into a JsonValue safely. Returns `null` on parse
 * failure; use {@link parseJson.result} for the failure reason or
 * {@link parseJson.withSchema} to validate the shape in one step.
 *
 * @safety The returned value is typed as `JsonValue` (untrusted shape).
 * Narrow with a schema (`parseJson.withSchema(schema, input)`) or with
 * runtime checks before reading fields.
 */
export function parseJson(input: string): JsonValue | null {
  try {
    return JSON.parse(input) as JsonValue;
  } catch {
    return null;
  }
}

parseJson.result = (input: string): Result<JsonValue, SyntaxError> => {
  try {
    return ok(JSON.parse(input) as JsonValue);
  } catch (e) {
    return err(e instanceof SyntaxError ? e : new SyntaxError(String(e)));
  }
};

parseJson.orThrow = (input: string): JsonValue => {
  return JSON.parse(input) as JsonValue;
};

/**
 * Parse JSON and validate the result against a schema. Returns `Result`
 * with the parse error or validation error, whichever fired first.
 */
parseJson.withSchema = <T>(
  schema: Validator<T>,
  input: string,
): Result<T, SyntaxError | ValidationError> => {
  const parsed = parseJson.result(input);
  if (!parsed.ok) {
    return parsed;
  }

  return schema.parse(parsed.value);
};
