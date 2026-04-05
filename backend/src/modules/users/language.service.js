import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Get all languages for a user
 */
export const getUserLanguages = async (userId) => {
  const records = await prisma.user_languages.findMany({
    where: { user_id: userId },
    include: { languages: true },
    orderBy: { proficiency_level: 'desc' }
  });

  return records.map((record) => ({
    ...record,
    id: record.language_id,
  }));
};

/**
 * Add a language to user profile
 */
export const addLanguage = async (userId, data) => {
  const record = await prisma.user_languages.upsert({
    where: {
      user_id_language_id: {
        user_id: userId,
        language_id: data.language_id,
      }
    },
    update: {
      proficiency_level: data.proficiency_level || 'intermediate',
    },
    create: {
      user_id: userId,
      language_id: data.language_id,
      proficiency_level: data.proficiency_level || 'intermediate'
    },
    include: { languages: true }
  });

  return {
    ...record,
    id: record.language_id,
  };
};

/**
 * Update language proficiency
 */
export const updateLanguageProficiency = async (userId, languageId, level) => {
  const userLang = await prisma.user_languages.findUnique({
    where: {
      user_id_language_id: {
        user_id: userId,
        language_id: languageId,
      }
    }
  });
  
  if (!userLang) {
    throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to update this language");
  }

  const updated = await prisma.user_languages.update({
    where: {
      user_id_language_id: {
        user_id: userId,
        language_id: languageId,
      }
    },
    data: { proficiency_level: level },
    include: { languages: true }
  });

  return {
    ...updated,
    id: updated.language_id,
  };
};

/**
 * Remove a language from user profile
 */
export const removeLanguage = async (userId, languageId) => {
  const userLang = await prisma.user_languages.findUnique({
    where: {
      user_id_language_id: {
        user_id: userId,
        language_id: languageId,
      }
    }
  });
  
  if (!userLang) {
    throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to delete this language");
  }

  return await prisma.user_languages.delete({
    where: {
      user_id_language_id: {
        user_id: userId,
        language_id: languageId,
      }
    }
  });
};

/**
 * Get all available languages
 */
export const getAllLanguages = async () => {
  return await prisma.languages.findMany({
    orderBy: { name: 'asc' }
  });
};
