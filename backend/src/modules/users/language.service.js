import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Get all languages for a user
 */
export const getUserLanguages = async (userId) => {
  return await prisma.user_languages.findMany({
    where: { user_id: userId },
    include: { languages: true },
    orderBy: { proficiency_level: 'desc' }
  });
};

/**
 * Add a language to user profile
 */
export const addLanguage = async (userId, data) => {
  return await prisma.user_languages.create({
    data: {
      user_id: userId,
      language_id: data.language_id,
      proficiency_level: data.proficiency_level || 3
    },
    include: { languages: true }
  });
};

/**
 * Update language proficiency
 */
export const updateLanguageProficiency = async (userId, languageId, level) => {
  const userLang = await prisma.user_languages.findFirst({ 
    where: { id: languageId, user_id: userId }
  });
  
  if (!userLang) {
    throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to update this language");
  }

  return await prisma.user_languages.update({
    where: { id: languageId },
    data: { proficiency_level: level },
    include: { languages: true }
  });
};

/**
 * Remove a language from user profile
 */
export const removeLanguage = async (userId, languageId) => {
  const userLang = await prisma.user_languages.findFirst({ 
    where: { id: languageId, user_id: userId }
  });
  
  if (!userLang) {
    throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to delete this language");
  }

  return await prisma.user_languages.delete({ where: { id: languageId } });
};

/**
 * Get all available languages
 */
export const getAllLanguages = async () => {
  return await prisma.languages.findMany({
    orderBy: { name: 'asc' }
  });
};
