export const ERROR_CODES = {
  RESOURCE_NOT_FOUND: {
    code: "RESOURCE_NOT_FOUND",
    message: "Resource not found",
    statusCode: 404,
  },
  RESOURCE_ALREADY_EXISTS: {
    code: "RESOURCE_ALREADY_EXISTS",
    message: "Resource already exists",
    statusCode: 409,
  },
  VALIDATION_FAILED: {
    code: "VALIDATION_FAILED",
    message: "Validation failed",
    statusCode: 400,
  },
  INVALID_FILTER: {
    code: "INVALID_FILTER",
    message: "Invalid filter parameter",
    statusCode: 400,
  },
  INVALID_STATUS_TRANSITION: {
    code: "INVALID_STATUS_TRANSITION",
    message: "Requested status transition is not allowed",
    statusCode: 409,
  },
} as const;