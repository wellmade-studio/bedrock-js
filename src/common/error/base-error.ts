/**
 * Base class for application errors. Subclass this instead of `Error` to
 * get:
 *  - `name` set to the subclass name automatically (so stack traces and
 *    `error.name` are informative without per-subclass boilerplate).
 *  - Native `cause` chaining preserved.
 *  - Support for narrowing via `instanceof` across module boundaries.
 *
 * @example
 *   export class UserNotFoundError extends BaseError {
 *     constructor(public readonly userId: string) {
 *       super(`user ${userId} not found`);
 *     }
 *   }
 */
export class BaseError extends Error {
  constructor(message?: string, options?: ErrorOptions) {
    super(message, options);
    // Derive `name` from the subclass. Done once per instance rather than as
    // a getter to keep the property enumerable in serialisation.
    Object.defineProperty(this, 'name', {
      value: this.constructor.name,
      configurable: true,
      writable: true,
    });
  }
}
