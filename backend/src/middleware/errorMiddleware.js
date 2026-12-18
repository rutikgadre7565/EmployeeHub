import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export function errorMiddleware(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred.';
  let validationDetails = null;

  if (err instanceof ZodError) {
    statusCode = 422;
    code = 'VALIDATION_ERROR';
    message = 'Input validation failed.';
    validationDetails = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      statusCode = 409;
      code = 'DUPLICATE_RECORD';
      message = 'A record with the provided unique value already exists.';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      code = 'INVALID_REFERENCE';
      message = 'Referenced record does not exist or cannot be removed.';
    } else if (err.code === 'P2025') {
      statusCode = 404;
      code = 'RECORD_NOT_FOUND';
      message = 'Requested record was not found.';
    } else {
      statusCode = 500;
      code = 'DATABASE_ERROR';
      message = 'A database error occurred.';
    }
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Malformed JSON request body.';
  } else if ((statusCode === 400 || statusCode === 422) && err.details) {
    validationDetails = err.details;
  }

  const logPayload = {
    err: statusCode >= 500 ? err : undefined,
    statusCode,
    code,
    method: req.method,
    path: req.originalUrl,
    userId: req.user?.id,
  };

  if (statusCode >= 500) {
    logger.error(logPayload, message);
  } else {
    logger.warn(logPayload, message);
  }

  const responseBody = {
    success: false,
    error: {
      code,
      message:
        statusCode >= 500 && env.NODE_ENV === 'production'
          ? 'Internal server error.'
          : message,
      ...(validationDetails ? { details: validationDetails } : {}),
    },
  };

  if (env.NODE_ENV === 'development' && statusCode >= 500 && err.stack) {
    responseBody.error.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
}
