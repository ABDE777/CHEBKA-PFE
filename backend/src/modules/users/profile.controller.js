import * as profileService from './profile.service.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Get current user profile
 */
export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getProfileByUserId(req.user.sub);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, profile, "Profile retrieved successfully"));
});

/**
 * Get any user profile by ID (Public view)
 */
export const getPublicProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getProfileByUserId(req.params.userId);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, profile, "Public profile retrieved successfully"));
});

/**
 * Update current user profile
 */
export const updateMyProfile = asyncHandler(async (req, res) => {
  const updatedProfile = await profileService.updateProfile(req.user.sub, req.body);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, updatedProfile, "Profile updated successfully"));
});

/**
 * Soft delete current user account
 */
export const deleteMyAccount = asyncHandler(async (req, res) => {
  await profileService.softDeleteProfile(req.user.sub);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, null, "Account deactivated successfully"));
});
