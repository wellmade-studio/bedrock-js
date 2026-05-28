/**
 * Minimal structured-logging interface. The toolbox does not ship an
 * implementation — pino, winston, pretty console output, the platform's
 * native logger — those are application choices. Pass a `Logger` instance
 * to bedrock APIs that accept one, or use {@link NoopLogger} when logging
 * is not desired.
 *
 * Conventions:
 *  - First argument is a short, stable message identifier (good cache key
 *    for log aggregators).
 *  - Second argument is a structured-attribute object — never positional
 *    interpolation. This is what makes the logs queryable.
 *
 * @example
 *   logger.info('user signed in', { userId, source: 'oauth' });
 *   logger.error('payment failed', { orderId, error });
 */
export interface Logger {
  debug: (message: string, attributes?: LogAttributes) => void;
  info: (message: string, attributes?: LogAttributes) => void;
  warn: (message: string, attributes?: LogAttributes) => void;
  error: (message: string, attributes?: LogAttributes) => void;
}

export type LogAttributes = Record<string, unknown>;

/** A logger that drops every call. Useful as a default. */
export const noopLogger: Logger = {
  debug() {},
  info() {},
  warn() {},
  error() {},
};

/**
 * A logger that forwards to `console.*`. Suitable for development and
 * scripts; do not use in production servers (no log levels, no formatting,
 * blocks the event loop on stdout).
 */
export const consoleLogger: Logger = {
  debug: (message, attrs) => console.debug(message, attrs ?? {}),
  info: (message, attrs) => console.info(message, attrs ?? {}),
  warn: (message, attrs) => console.warn(message, attrs ?? {}),
  error: (message, attrs) => console.error(message, attrs ?? {}),
};
