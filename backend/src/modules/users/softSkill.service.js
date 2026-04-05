import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Get all soft skills for a user
 */
export const getUserSoftSkills = async (userId) => {
  return await prisma.user_soft_skills.findMany({
    where: { user_id: userId },
    include: { soft_skills: true }
  });
};

/**
 * Add a soft skill to user profile
 */
export const addSoftSkill = async (userId, data) => {
  return await prisma.user_soft_skills.create({
    data: {
      user_id: userId,
      soft_skill_id: data.soft_skill_id
    },
    include: { soft_skills: true }
  });
};

/**
 * Remove a soft skill from user profile
 */
export const removeSoftSkill = async (userId, softSkillId) => {
  const userSoftSkill = await prisma.user_soft_skills.findUnique({ 
    where: { id: softSkillId } 
  });
  
  if (!userSoftSkill || userSoftSkill.user_id !== userId) {
    throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to delete this soft skill");
  }

  return await prisma.user_soft_skills.delete({ where: { id: softSkillId } });
};
