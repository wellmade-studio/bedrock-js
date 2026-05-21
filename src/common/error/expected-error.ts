import { BaseError } from './base-error.js';

/**
 * An error that represents a *recoverable*, user-visible outcome — not a
 * bug. Use it for cases the system anticipates: validation failed, item not
 * found, permission denied, rate-limited. Reserve plain `Error` (or other
 * BaseError subclasses) for programming bugs and unexpected failures.
 *
 * The distinction matters for two reasons:
 *  1. Logging: expected errors are usually `warn` or `info`; programming
 *     errors are `error` and should page someone.
 *  2. Surface: error boundaries / HTTP layers can show an ExpectedError's
 *     message to end users; an unexpected `Error` should be sanitised.
 *
 * The optional `code` is a stable machine-readable identifier (e.g. an
 * HTTP-style slug like `"USER_NOT_FOUND"`) for downstream branching.
 */
export class ExpectedError extends BaseError {
  readonly code: string | undefined;

  constructor(message: string, options?: ErrorOptions & { code?: string }) {
    super(message, options);
    this.code = options?.code;
  }
}
