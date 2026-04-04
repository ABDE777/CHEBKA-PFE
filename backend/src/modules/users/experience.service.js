import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Adds a new professional experience to user profile
 */
export const addExperience = async (userId, experienceData) => {
  return await prisma.experiences.create({
    data: {
      user_id: userId,
      company_name: experienceData.company_name,
      job_title: experienceData.job_title,
      employment_type: experienceData.employment_type,
      location: experienceData.location,
      start_date: new Date(experienceData.start_date),
      end_date: experienceData.end_date ? new Date(experienceData.end_date) : null,
      is_current: experienceData.is_current || false,
      description: experienceData.description
    }
  });
};

/**
 * Updates an existing experience
 */
export const updateExperience = async (experienceId, userId, experienceData) => {
  const exp = await prisma.experiences.findUnique({ where: { id: experienceId } });
  if (!exp || exp.user_id !== userId) throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to update this experience");

  return await prisma.experiences.update({
    where: { id: experienceId },
    data: { ...experienceData }
  });
};

/**
 * Removes an experience
 */
export const deleteExperience = async (experienceId, userId) => {
  const exp = await prisma.experiences.findUnique({ where: { id: experienceId } });
  if (!exp || exp.user_id !== userId) throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to delete this experience");

  return await prisma.experiences.delete({ where: { id: experienceId } });
};
