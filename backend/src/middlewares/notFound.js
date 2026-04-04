import { ApiError } from '../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Handle 404 - Not Found errors for any undefined routes.
 */
export const notFound = (req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, "Ressource non trouvée"));
};
