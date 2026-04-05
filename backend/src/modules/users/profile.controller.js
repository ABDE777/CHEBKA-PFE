import * as profileService from './profile.service.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';
import prisma from '../../database/prisma.js';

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

/**
 * Upload avatar image
 */
export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'No file uploaded');
  }

  const avatarUrl = `/uploads/avatars/${req.file.filename}`;

  try {
    const profile = await prisma.profiles.update({
      where: { user_id: req.user.id },
      data: { avatar_url: avatarUrl }
    });

    res.json({
      message: 'Avatar uploaded successfully',
      avatar_url: avatarUrl,
      profile
    });
  } catch (error) {
    // If profile doesn't exist, create it
    if (error.code === 'P2025') {
      const newProfile = await prisma.profiles.create({
        data: {
          user_id: req.user.id,
          first_name: '', // Required field
          last_name: '',  // Required field
          avatar_url: avatarUrl
        }
      });

      res.json({
        message: 'Avatar uploaded successfully',
        avatar_url: avatarUrl,
        profile: newProfile
      });
    } else {
      throw error;
    }
  }
});

/**
 * Upload banner image
 */
export const uploadBanner = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'No file uploaded');
  }

  const bannerUrl = `/uploads/banners/${req.file.filename}`;

  try {
    const profile = await prisma.profiles.update({
      where: { user_id: req.user.id },
      data: { banner_url: bannerUrl }
    });

    res.json({
      message: 'Banner uploaded successfully',
      banner_url: bannerUrl,
      profile
    });
  } catch (error) {
    // If profile doesn't exist, create it
    if (error.code === 'P2025') {
      const newProfile = await prisma.profiles.create({
        data: {
          user_id: req.user.id,
          first_name: '', // Required field
          last_name: '',  // Required field
          banner_url: bannerUrl
        }
      });

      res.json({
        message: 'Banner uploaded successfully',
        banner_url: bannerUrl,
        profile: newProfile
      });
    } else {
      throw error;
    }
  }
});
