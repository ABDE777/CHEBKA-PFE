import prisma from '../../database/prisma.js';

/**
 * findUnique is the core method for user lookup via keycloak_id (the primary auth link)
 */
export const findByKeycloakId = async (keycloakId) => {
  return await prisma.users.findUnique({
    where: { keycloak_id: keycloakId },
    include: { profiles: true }
  });
};

/**
 * Upserts a user in the local database when they login via Keycloak
 */
export const upsertUser = async (userData) => {
  return await prisma.users.upsert({
    where: { keycloak_id: userData.keycloak_id },
    update: {
      email: userData.email,
      last_login_at: new Date()
    },
    create: {
      keycloak_id: userData.keycloak_id,
      email: userData.email,
      username: userData.username,
      global_role: userData.role || 'user',
      profiles: {
        create: {
          first_name: userData.first_name || '',
          last_name: userData.last_name || ''
        }
      }
    }
  });
};

/**
 * Counts total active users for admin dashboard
 */
export const countActiveUsers = async () => {
  return await prisma.users.count({
    where: { is_active: true, deleted_at: null }
  });
};
