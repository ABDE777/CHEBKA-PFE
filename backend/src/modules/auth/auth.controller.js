import * as authService from './auth.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Controller to fetch the current authenticated user from the database.
 */
export const getMe = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.sub) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "User context missing (no sub in token)");
  }

  const user = await authService.getCurrentUser(req.user.sub);

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found in local database after sync");
  }

  res.status(httpStatus.OK).send(user);
});
