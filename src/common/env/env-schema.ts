import { parseBoolean } from '../parser/parse-boolean.js';
import { parseInteger } from '../parser/parse-integer.js';
import { parseNumber } from '../parser/parse-number.js';
import type { Result } from '../result/result.js';
import { err, ok } from '../result/result.js';
import type { Validator } from '../validator/validator.js';
import { ValidationError } from '../validator/validator.js';

/**
 * Build a typed, validated view of process environment variables (or any
 * `Record<string, string | undefined>` source). Each variable is declared
 * with its kind, optional default, and optional bounds; bedrock parses
 * the raw strings and aggregates failures into a single ValidationError.
 *
 * @example
 *   const env = envSchema({
 *     PORT: { kind: 'integer', min: 1, max: 65535, default: 3000 },
 *     DATABASE_URL: { kind: 'string', required: true },
 *     LOG_LEVEL: { kind: 'enum', values: ['debug', 'info', 'warn', 'error'] as const },
 *     FEATURE_X: { kind: 'boolean', default: false },
 *   });
 *   if (!env.ok) { logger.error('bad env', { issues: env.error.issues }); process.exit(2); }
 *   env.value.PORT;          // number
 *   env.value.DATABASE_URL;  // string
 *
 * @safety Reads from `process.env` by default; pass `source` to validate a
 * synthetic environment (tests, ephemeral overrides).
 */
export function envSchema<S extends EnvShape>(
  shape: S,
  source: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {},
): Result<EnvOutput<S>, ValidationError> {
  const issues: Array<{ path: [string]; message: string }> = [];
  const out: Record<string, unknown> = {};

  for (const [name, spec] of Object.entries(shape)) {
    const raw = source[name];
    if (raw === undefined || raw === '') {
      if (
        'default' in spec &&
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- spec is user input; types are declared, not verified
        spec.default !== undefined
      ) {
        out[name] = spec.default;
      } else if (spec.required) {
        issues.push({ path: [name], message: `${name} is required` });
      }

      // optional and absent: omit entirely
      continue;
    }

    switch (spec.kind) {
      case 'string': {
        out[name] = raw;
        break;
      }

      case 'number': {
        const n = parseNumber(raw);
        if (n === null) {
          issues.push({ path: [name], message: `${name}: expected a number, got '${raw}'` });
        } else if (spec.min !== undefined && n < spec.min) {
          issues.push({ path: [name], message: `${name}: ${n} < min (${spec.min})` });
        } else if (spec.max !== undefined && n > spec.max) {
          issues.push({ path: [name], message: `${name}: ${n} > max (${spec.max})` });
        } else {
          out[name] = n;
        }

        break;
      }

      case 'integer': {
        const options: { min?: number; max?: number } = {};
        if (spec.min !== undefined) {
          options.min = spec.min;
        }

        if (spec.max !== undefined) {
          options.max = spec.max;
        }

        const i = parseInteger(raw, options);
        if (i === null) {
          issues.push({
            path: [name],
            message: `${name}: expected an integer in range, got '${raw}'`,
          });
        } else {
          out[name] = i;
        }

        break;
      }

      case 'boolean': {
        const b = parseBoolean(raw);
        if (b === null) {
          issues.push({ path: [name], message: `${name}: expected a boolean, got '${raw}'` });
        } else {
          out[name] = b;
        }

        break;
      }

      case 'enum': {
        if (!spec.values.includes(raw)) {
          issues.push({
            path: [name],
            message: `${name}: expected one of ${spec.values.join(', ')}, got '${raw}'`,
          });
        } else {
          out[name] = raw;
        }

        break;
      }
    }
  }

  if (issues.length > 0) {
    return err(
      new ValidationError(`environment validation failed: ${issues.length} issue(s)`, issues),
    );
  }

  return ok(out as EnvOutput<S>);
}

/**
 * Convenience: wrap an `envSchema` call as a Validator, so it slots into
 * the same composition points as schema-validated payloads.
 */
export function envValidator<S extends EnvShape>(shape: S): Validator<EnvOutput<S>> {
  return {
    parse(input: unknown) {
      if (input === null || typeof input !== 'object') {
        return err(new ValidationError('expected an environment-record object'));
      }

      return envSchema(shape, input as Record<string, string | undefined>);
    },
  };
}

export type EnvSpec =
  | { kind: 'string'; required?: boolean; default?: string }
  | { kind: 'number'; required?: boolean; default?: number; min?: number; max?: number }
  | { kind: 'integer'; required?: boolean; default?: number; min?: number; max?: number }
  | { kind: 'boolean'; required?: boolean; default?: boolean }
  | { kind: 'enum'; values: readonly string[]; required?: boolean; default?: string };

export type EnvShape = Record<string, EnvSpec>;

type EnvValue<S extends EnvSpec> = S extends { kind: 'string' }
  ? string
  : S extends { kind: 'number' }
    ? number
    : S extends { kind: 'integer' }
      ? number
      : S extends { kind: 'boolean' }
        ? boolean
        : S extends { kind: 'enum'; values: ReadonlyArray<infer V> }
          ? V
          : never;

type IsRequired<S extends EnvSpec> = S extends { required: true }
  ? true
  : S extends { default: unknown }
    ? true
    : false;

export type EnvOutput<S extends EnvShape> = {
  [K in keyof S as IsRequired<S[K]> extends true ? K : never]: EnvValue<S[K]>;
} & {
  [K in keyof S as IsRequired<S[K]> extends true ? never : K]?: EnvValue<S[K]>;
};
