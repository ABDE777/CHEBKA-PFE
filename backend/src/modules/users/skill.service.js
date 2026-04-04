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

/**
 * Lists all available skills (for autocomplete)
 */
export const getAllSkills = async (search = '') => {
  const where = search
    ? { name: { contains: search.toLowerCase() } }
    : {};
  
  return await prisma.skills.findMany({
    where,
    select: {
      id: true,
      name: true,
      category: true,
    },
    orderBy: { name: 'asc' },
    take: 50,
  });
};

/**
 * Finds a skill by its UUID
 */
export const getSkillById = async (skillId) => {
  return await prisma.skills.findUnique({
    where: { id: skillId },
  });
};
