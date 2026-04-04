import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Adds educational entry
 */
export const addEducation = async (userId, educationData) => {
  return await prisma.education.create({
    data: {
      user_id: userId,
      institution_name: educationData.institution_name,
      degree: educationData.degree,
      field_of_study: educationData.field_of_study,
      start_date: educationData.start_date ? new Date(educationData.start_date) : null,
      end_date: educationData.end_date ? new Date(educationData.end_date) : null,
      grade: educationData.grade,
      description: educationData.description
    }
  });
};

/**
 * Updates educational entry
 */
export const updateEducation = async (educationId, userId, educationData) => {
  const edu = await prisma.education.findUnique({ where: { id: educationId } });
  if (!edu || edu.user_id !== userId) throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to update this education record");

  return await prisma.education.update({
    where: { id: educationId },
    data: { ...educationData }
  });
};

/**
 * Deletes educational entry
 */
export const deleteEducation = async (educationId, userId) => {
  const edu = await prisma.education.findUnique({ where: { id: educationId } });
  if (!edu || edu.user_id !== userId) throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to delete this education record");

  return await prisma.education.delete({ where: { id: educationId } });
};
