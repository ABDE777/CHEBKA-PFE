/**
 * Utility to check if a user is authorized to modify a specific resource.
 * Checks for owner or administrative roles.
 */
export const isOwnerOrAdmin = (user, ownerId) => {
  // Keycloak sub = user identity in our database
  const isAdmin = user.realm_access?.roles?.includes('admin');
  const isOwner = user.sub === ownerId;

  return isAdmin || isOwner;
};

/**
 * Standardized check for profile access rights
 */
export const canModifyProfile = (req, targetUserId) => {
  return isOwnerOrAdmin(req.user, targetUserId);
};

/**
 * Standardized check for project access rights
 */
export const canModifyProject = (req, projectOwnerId) => {
  return isOwnerOrAdmin(req.user, projectOwnerId);
};
