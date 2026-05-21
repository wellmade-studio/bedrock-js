import { BaseError } from '../error/base-error.js';

/** Network-level failure: DNS, TCP, TLS, or the runtime's fetch threw. */
export class NetworkError extends BaseError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
  }
}

/** Server responded with a non-2xx status. */
export class HttpError extends BaseError {
  constructor(
    message: string,
    readonly status: number,
    readonly response: Response,
  ) {
    super(message);
  }
}

/** Response could not be decoded as the expected content type. */
export class HttpDecodeError extends BaseError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
  }
}
