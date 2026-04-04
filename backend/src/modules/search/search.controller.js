import * as searchService from './search.service.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import httpStatus from 'http-status';

/**
 * Handle global semantic search requests
 */
export const searchGlobal = asyncHandler(async (req, res) => {
  const { q, limit } = req.query;
  const results = await searchService.globalSemanticSearch(q, parseInt(limit) || 5);
  
  return res.status(httpStatus.OK).json(
    new ApiResponse(httpStatus.OK, results, "Global semantic search completed successfully")
  );
});

/**
 * Handle specific user semantic search (Find talent)
 */
export const searchTalent = asyncHandler(async (req, res) => {
  const { q, limit } = req.query;
  const { users } = await searchService.globalSemanticSearch(q, parseInt(limit) || 10);
  
  return res.status(httpStatus.OK).json(
    new ApiResponse(httpStatus.OK, users, "Talent search completed successfully")
  );
});
