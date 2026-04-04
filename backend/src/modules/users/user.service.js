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

export const updateUserProfile = async (userId, profileData) => {
  return await prisma.profiles.update({
    where: { user_id: userId },
    data: profileData,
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
    },
  });
};

export const getUserProfile = async (userId) => {
  return await prisma.profiles.findUnique({
    where: { user_id: userId },
  });
};
