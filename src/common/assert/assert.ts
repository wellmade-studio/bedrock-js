import { formatValue } from '../format-value/format-value.js';

/**
 * Assert that `condition` is truthy. On failure, throws an `AssertionError`
 * with `message` (or a default).
 *
 * Use `assert` for *input contracts* — facts a caller is required to
 * provide. For impossible internal states, prefer {@link invariant}; the
 * names communicate intent to readers and to LLMs reading the code.
 *
 * @safety Always throws on failure — never silently coerces. Do not use in
 * hot loops without measuring; the error path constructs a stack trace.
 */
export function assert(condition: unknown, message?: string): asserts condition {
  if (!condition) throw new AssertionError(message ?? 'assertion failed');
}

/**
 * Assert that a value is neither `null` nor `undefined`, narrowing the type
 * accordingly.
 *
 * @example
 *   const user = users.get(id);
 *   assertExists(user, `user ${id}`);
 *   user.email; // narrowed to defined
 */
export function assertExists<T>(
  value: T | null | undefined,
  name?: string,
): asserts value is T {
  if (value === null || value === undefined) {
    throw new AssertionError(`expected ${name ?? 'value'} to exist, got ${formatValue(value)}`);
  }
}

/**
 * Mark an unreachable branch — typically the `default` of a switch on a
 * discriminated union, after all known cases are handled.
 *
 * @example
 *   switch (event.kind) {
 *     case 'a': return handleA(event);
 *     case 'b': return handleB(event);
 *     default: return assertNever(event);
 *   }
 */
export function assertNever(value: never, message?: string): never {
  throw new AssertionError(message ?? `unexpected value ${formatValue(value)} in exhaustive check`);
}

/**
 * Assert an *internal* invariant — something that should always be true if
 * the code is correct. Reach for `invariant` when the failure would indicate
 * a bug, not bad input; reach for {@link assert} when the failure means the
 * caller violated a contract.
 *
 * Semantically identical to `assert`; the distinct name guides readers (and
 * LLM agents) toward the right choice.
 */
export function invariant(condition: unknown, message?: string): asserts condition {
  if (!condition) throw new AssertionError(message ?? 'invariant violated');
}

export class AssertionError extends Error {
  override readonly name = 'AssertionError';

  constructor(message: string) {
    super(message);
  }
}
