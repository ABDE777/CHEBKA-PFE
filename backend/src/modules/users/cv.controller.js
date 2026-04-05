import * as userService from './user.service.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import httpStatus from 'http-status';
import { generateCVBufferFromCvData } from '../documents/cvGenerator.service.js';

/**
 * Get user's CV data for builder
 */
export const getCVData = asyncHandler(async (req, res) => {
  const cvData = await userService.getUserCVData(req.user.id);
  return res.status(httpStatus.OK).json(new ApiResponse(httpStatus.OK, cvData, "CV data retrieved successfully"));
});

/**
 * Generate CV PDF from user data
 */
export const generateCV = asyncHandler(async (req, res) => {
  const { template, sections } = req.body;
  
  try {
    const cvData = await userService.getUserCVData(req.user.id);
    const pdfBuffer = await generateCVBufferFromCvData({
      template: template || 'modern',
      sections: sections || [],
      data: cvData,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="custom-resume.pdf"');
    res.status(httpStatus.OK).send(pdfBuffer);
  } catch (error) {
    console.error('CV generation error:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json(
      new ApiResponse(httpStatus.INTERNAL_SERVER_ERROR, null, "Failed to generate CV")
    );
  }
});
