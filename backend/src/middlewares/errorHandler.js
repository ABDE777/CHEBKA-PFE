import { ApiError } from '../utils/ApiError.js';
import logger from '../config/logger.js';
import httpStatus from 'http-status';

/**
 * Global centralized error handler for express.
 * Standardizes all error responses into the same JSON format.
 */
export const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;

  if (!(err instanceof ApiError)) {
    statusCode = err.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
    message = err.message || "Internal Server Error";
    err = new ApiError(statusCode, message, [], err.stack);
  }

  const response = {
    code: statusCode,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    success: false,
    timestamp: new Date().toISOString()
  };

  if (statusCode >= 500) {
    logger.error(`[GlobalErrorHandler] Error: ${err.message}`, err.stack);
  } else {
    logger.warn(`[GlobalErrorHandler] Non-critical Error: ${err.message}`);
  }

  res.status(statusCode).json(response);
};
