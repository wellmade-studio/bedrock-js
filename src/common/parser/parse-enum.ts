import { formatValue } from '../format-value/format-value.js';
import type { Result } from '../result/result.js';
import { err, ok } from '../result/result.js';
import { ParseError } from './parse-error.js';

/**
 * Build a parser for a string-literal union. Pass the allowed values as
 * a readonly tuple (`as const`) so TypeScript infers the precise literal
 * type.
 *
 * @example
 *   const parseLogLevel = parseEnum(['debug', 'info', 'warn', 'error'] as const);
 *   parseLogLevel('warn');     // 'warn'
 *   parseLogLevel('unknown');  // null
 */
export function parseEnum<const T extends string>(values: readonly T[]): EnumParser<T> {
  const valueSet = new Set<T>(values);

  const parse = (input: unknown): T | null =>
    typeof input === 'string' && valueSet.has(input as T) ? (input as T) : null;

  const buildErrorMessage = (input: unknown) =>
    `expected one of ${values.map((v) => JSON.stringify(v)).join(', ')}, got ${formatValue(input)}`;

  return Object.assign(parse, {
    result: (input: unknown): Result<T, ParseError> => {
      const out = parse(input);

      return out === null ? err(new ParseError(buildErrorMessage(input))) : ok(out);
    },
    orThrow: (input: unknown): T => {
      const out = parse(input);
      if (out === null) {
        throw new ParseError(buildErrorMessage(input));
      }

      return out;
    },
    values,
  });
}

export interface EnumParser<T extends string> {
  (input: unknown): T | null;
  result: (input: unknown) => Result<T, ParseError>;
  orThrow: (input: unknown) => T;
  readonly values: readonly T[];
}
