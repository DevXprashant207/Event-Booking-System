/**
 * Application error with HTTP status + stable machine code for API clients.
 * `details` carries optional structured context (e.g. validation field errors).
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    // Preserve instanceof behavior when targeting ES5/ transpiled runtimes.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
