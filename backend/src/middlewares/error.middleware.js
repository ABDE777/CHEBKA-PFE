import httpStatus from 'http-status';
import logger from '../config/logger.js'; // Assuming logger is available or will be refined

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;

  // Set default error status to Internal Server Error
  if (!statusCode) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR;
  }

  // Log the error for infrastructure monitoring
  console.error(`[Error] ${statusCode} - ${message}`, err.stack);

  const response = {
    code: statusCode,
    message: message || httpStatus[statusCode],
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  res.status(statusCode).json(response);
};

export default errorHandler;
