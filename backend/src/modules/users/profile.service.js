import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Gets a full user profile including academic background and skills
 */
export const getProfileByUserId = async (userId) => {
  const profile = await prisma.profiles.findUnique({
    where: { user_id: userId },
    include: {
      users: { select: { email: true, username: true, global_role: true, subscription_tier: true } },
      education: true,
      experiences: { include: { experience_skills: { include: { skills: true } } } },
      user_skills: { include: { skills: true } },
      user_soft_skills: { include: { soft_skills: true } },
      user_languages: { include: { languages: true } },
      certificates: true,
      external_projects: true
    }
  });

  if (!profile) throw new ApiError(httpStatus.NOT_FOUND, 'Profile not found');
  return profile;
};

/**
 * Updates basic profile information (Bio, Headline, Avatar, URLs)
 */
export const updateProfile = async (userId, profileData) => {
  return await prisma.profiles.update({
    where: { user_id: userId },
    data: {
      first_name: profileData.first_name,
      last_name: profileData.last_name,
      headline: profileData.headline,
      bio: profileData.bio,
      avatar_url: profileData.avatar_url,
      city: profileData.city,
      country: profileData.country,
      availability_status: profileData.availability_status,
      github_url: profileData.github_url,
      linkedin_url: profileData.linkedin_url,
      portfolio_url: profileData.portfolio_url
    }
  });
};

/**
 * Deletes a user profile (Soft delete via deleted_at)
 */
export const softDeleteProfile = async (userId) => {
  return await prisma.users.update({
    where: { id: userId },
    data: { deleted_at: new Date(), is_active: false }
  });
};
