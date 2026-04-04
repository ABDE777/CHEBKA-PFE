import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Associates a skill with a user profile
 */
export const addUserSkillBySkillId = async (userId, skillId, proficiencyLevel, yearsOfExperience) => {
  return await prisma.user_skills.create({
    data: {
      user_id: userId,
      skill_id: skillId,
      proficiency_level: proficiencyLevel,
      years_of_experience: yearsOfExperience
    }
  });
};

/**
 * Detaches a skill from a user profile
 */
export const deleteUserSkill = async (userId, skillId) => {
  return await prisma.user_skills.delete({
    where: {
      user_id_skill_id: {
        user_id: userId,
        skill_id: skillId
      }
    }
  });
};

/**
 * Finds or creates a global skill entry
 */
export const findOrCreateGlobalSkill = async (name, category) => {
  return await prisma.skills.upsert({
    where: { name: name.toLowerCase() },
    update: {},
    create: {
      name: name.toLowerCase(),
      category: category
    }
  });
};
