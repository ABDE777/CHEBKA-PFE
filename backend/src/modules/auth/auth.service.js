import prisma from '../../database/prisma.js';

/**
 * Synchronize a Keycloak user with the local database.
 * If the user doesn't exist, it creates it along with a default profile.
 */
export const syncUserWithKeycloak = async (decodedToken) => {
  const { sub: keycloak_id, email, preferred_username: username } = decodedToken;

  if (!keycloak_id || !email) {
    throw new Error('Invalid token: missing required fields (sub, email)');
  }

  // Use transaction to ensure user and profile are created together
  return await prisma.$transaction(async (tx) => {
    let user = await tx.users.findUnique({
      where: { keycloak_id }
    });

    if (!user) {
      // Create user
      user = await tx.users.create({
        data: {
          keycloak_id,
          email,
          username: username || email.split('@')[0],
          global_role: 'user',
          subscription_tier: 'free'
        }
      });

      // Create default profile
      await tx.profiles.create({
        data: {
          user_id: user.id,
          first_name: decodedToken.given_name || '',
          last_name: decodedToken.family_name || '',
          headline: 'Nouveau membre Chebka'
        }
      });
    } else {
      // Optional: Update last_login_at
      await tx.users.update({
        where: { id: user.id },
        data: { last_login_at: new Date() }
      });
    }

    return user;
  });
};

/**
 * Get the full user object (including profile and skills) by Keycloak ID.
 */
export const getCurrentUser = async (keycloak_id) => {
  return await prisma.users.findUnique({
    where: { keycloak_id },
    include: {
      profiles: true,
      user_skills: {
        include: {
          skills: true
        }
      }
    }
  });
};
