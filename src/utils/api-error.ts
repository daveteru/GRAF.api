/**
 * An error with an HTTP status. `code` and `details` are optional, for errors
 * the client needs to identify programmatically (e.g. to translate the message).
 */
export class ApiError extends Error {
  status: number;
  code?: string;
  details?: Record<string, unknown>;

  constructor(
    message: string,
    status: number,
    options?: { code?: string; details?: Record<string, unknown> },
  ) {
    super(message);
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
  }
}
