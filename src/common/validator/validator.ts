import { BaseError } from '../error/base-error.js';
import { type Result } from '../result/result.js';

/**
 * Minimal validator contract. Anything that can parse an `unknown` into a
 * typed value implements this — Zod schemas (with a thin adapter), Valibot,
 * ArkType, or hand-rolled checks.
 *
 * Bedrock takes a `Validator<T>` wherever it accepts schemas (e.g.
 * fetchJson, envSchema, parseJson.withSchema). Keeping the interface tiny
 * keeps bedrock free of validator runtime dependencies and free to evolve
 * independently of any single library's release cadence.
 *
 * @safety Implementations must be **pure** and never throw on invalid
 * input; return `err(new ValidationError(...))` instead. A throwing
 * validator will bubble unexpectedly through bedrock's Result-returning
 * APIs.
 */
export interface Validator<T> {
  parse(input: unknown): Result<T, ValidationError>;
}

/**
 * Raised when an input does not match the expected shape. The `issues`
 * list is machine-readable (one entry per field that failed); the
 * `message` is the human-readable summary.
 */
export class ValidationError extends BaseError {
  readonly issues: ReadonlyArray<ValidationIssue>;

  constructor(message: string, issues: ReadonlyArray<ValidationIssue> = []) {
    super(message);
    this.issues = issues;
  }
}

export interface ValidationIssue {
  readonly path: ReadonlyArray<string | number>;
  readonly message: string;
}
