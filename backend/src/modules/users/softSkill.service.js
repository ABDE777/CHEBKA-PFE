import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Get all soft skills for a user
 */
export const getUserSoftSkills = async (userId) => {
  const records = await prisma.user_soft_skills.findMany({
    where: { user_id: userId },
    include: { soft_skills: true }
  });

  return records.map((record) => ({
    ...record,
    id: record.soft_skill_id,
  }));
};

/**
 * Add a soft skill to user profile
 * Creates soft skill if it doesn't exist, or finds existing one by name
 */
export const addSoftSkill = async (userId, data) => {
  // Support both skill_name/name (from frontend) and soft_skill_id (legacy)
  let softSkillId = data.soft_skill_id;
  const skillName = data.skill_name || data.name;
  
  if (!softSkillId && skillName) {
    const trimmedName = skillName.trim();
    
    // Try to find existing soft skill by name
    let softSkill = await prisma.soft_skills.findFirst({
      where: { name: { equals: trimmedName, mode: 'insensitive' } }
    });
    
    // Create new soft skill if not found
    if (!softSkill) {
      softSkill = await prisma.soft_skills.create({
        data: { name: trimmedName }
      });
    }
    
    softSkillId = softSkill.id;
  }
  
  if (!softSkillId) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Either skill_name/name or soft_skill_id is required");
  }

  const record = await prisma.user_soft_skills.upsert({
    where: {
      user_id_soft_skill_id: {
        user_id: userId,
        soft_skill_id: softSkillId,
      }
    },
    update: {
      level: data.level || null,
    },
    create: {
      user_id: userId,
      soft_skill_id: softSkillId,
      level: data.level || null,
    },
    include: { soft_skills: true }
  });

  return {
    ...record,
    id: record.soft_skill_id,
  };
};

/**
 * Remove a soft skill from user profile
 */
export const removeSoftSkill = async (userId, softSkillId) => {
  const userSoftSkill = await prisma.user_soft_skills.findUnique({
    where: {
      user_id_soft_skill_id: {
        user_id: userId,
        soft_skill_id: softSkillId,
      }
    }
  });
  
  if (!userSoftSkill) {
    throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to delete this soft skill");
  }

  return await prisma.user_soft_skills.delete({
    where: {
      user_id_soft_skill_id: {
        user_id: userId,
        soft_skill_id: softSkillId,
      }
    }
  });
};
