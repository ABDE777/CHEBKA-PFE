import prisma from '../../database/prisma.js';

export const syncUserWithDb = async (userData) => {
  // Support both keycloakId (from authenticate.js) and sub (from decoded token in req.user)
  const keycloakId = userData.keycloakId || userData.sub;
  const { email, username, given_name, family_name } = userData;

  try {
    // Upsert user based on keycloak_id
    const user = await prisma.users.upsert({
      where: { keycloak_id: keycloakId },
      update: {
        email: email,
        username: username,
      },
      create: {
        keycloak_id: keycloakId,
        email: email,
        username: username,
        global_role: 'user', // Default role
        profiles: {
          create: {
            first_name: given_name || username || '',
            last_name: family_name || '',
          },
        },
      },
      include: {
        profiles: true,
      },
    });

    return user;
  } catch (error) {
    console.error('Error syncing user with database:', error);
    throw error;
  }
};

/**
 * Get user's complete CV data for builder
 */
export const getUserCVData = async (userId) => {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    include: {
      profiles: true,
      user_skills: {
        include: {
          skills: true
        }
      },
      experiences: true,
      education: true,
      certificates: true,
      user_languages: {
        include: {
          languages: true
        }
      },
      user_soft_skills: {
        include: {
          soft_skills: true
        }
      },
      external_projects: true,
      projects: {
        where: { deleted_at: null }
      }
    }
  });

  if (!user) {
    throw new Error('User not found');
  }

  return {
    profile: user.profiles,
    skills: user.user_skills,
    softSkills: user.user_soft_skills,
    experience: user.experiences,
    education: user.education,
    certificates: user.certificates,
    languages: user.user_languages,
    projects: user.external_projects,
    collaborativeProjects: user.projects
  };
};

export const updateUserProfile = async (userId, profileData) => {
  const allowedFields = [
    'first_name',
    'last_name',
    'headline',
    'bio',
    'avatar_url',
    'banner_url',
    'city',
    'country',
    'availability_status',
    'github_url',
    'linkedin_url',
    'portfolio_url',
  ];

  const data = Object.fromEntries(
    Object.entries(profileData).filter(([key, value]) => allowedFields.includes(key) && value !== undefined)
  );

  return await prisma.profiles.update({
    where: { user_id: userId },
    data,
  });
};

export const addUserSkill = async (userId, skillId, proficiencyLevel, yearsOfExperience) => {
  return await prisma.user_skills.upsert({
    where: {
      user_id_skill_id: {
        user_id: userId,
        skill_id: skillId,
      },
    },
    update: {
      proficiency_level: proficiencyLevel,
      years_of_experience: yearsOfExperience,
    },
    create: {
      user_id: userId,
      skill_id: skillId,
      proficiency_level: proficiencyLevel,
      years_of_experience: yearsOfExperience,
    },
  });
};

export const removeUserSkill = async (userId, skillId) => {
  return await prisma.user_skills.delete({
    where: {
      user_id_skill_id: {
        user_id: userId,
        skill_id: skillId,
      },
    },
  });
};

export const getUserById = async (id) => {
  return await prisma.users.findUnique({
    where: { id },
    include: {
      profiles: true,
      user_skills: {
        include: { skills: true },
      },
      user_soft_skills: {
        include: { soft_skills: true },
      },
    },
  });
};

export const getUserProfile = async (userId) => {
  return await prisma.profiles.findUnique({
    where: { user_id: userId },
  });
};
