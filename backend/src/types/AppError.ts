import { ERROR_CODES } from './errorCodes.js';

export default class ApiError extends Error {
  statusCode: number;
  code?: string;
  isOperational: boolean;

  details?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode = 500,
    code?: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'ApiError';
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

 
  static fromCode(
    key: keyof typeof ERROR_CODES,
    messageOverride?: string,
    details?: Record<string, unknown>,
  ) {
    const def = ERROR_CODES[key];
    return new ApiError(messageOverride ?? def.message, def.statusCode, def.code, details);
  }

  /**
   * Attach (or replace) the structured details payload. Returns `this` for fluent chaining.
   */
  withDetails(details: Record<string, unknown>) {
    this.details = details;
    return this;
  }
}








