import * as activityService from './activity.service.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import httpStatus from 'http-status';

/**
 * Get user's complete activity feed
 */
export const getUserActivity = asyncHandler(async (req, res) => {
  const activity = await activityService.getUserActivity(req.user.id);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, activity, "Activity retrieved successfully"));
});

/**
 * Get user's job applications
 */
export const getUserJobApplications = asyncHandler(async (req, res) => {
  const applications = await activityService.getUserJobApplications(req.user.id);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, applications, "Job applications retrieved successfully"));
});

/**
 * Get user's project requests/memberships
 */
export const getUserProjectRequests = asyncHandler(async (req, res) => {
  const requests = await activityService.getUserProjectRequests(req.user.id);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, requests, "Project requests retrieved successfully"));
});

/**
 * Get user's event registrations
 */
export const getUserEventRegistrations = asyncHandler(async (req, res) => {
  const registrations = await activityService.getUserEventRegistrations(req.user.id);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, registrations, "Event registrations retrieved successfully"));
});
