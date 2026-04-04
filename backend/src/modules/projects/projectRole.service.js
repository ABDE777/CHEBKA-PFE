import prisma from '../../database/prisma.js';

/**
 * Manages specialized roles within a project (e.g. Lead, Frontend, QA)
 */
export const createProjectRole = async (projectId, title, description, permissions) => {
  return await prisma.project_roles.create({
    data: {
      project_id: projectId,
      title,
      description,
      permissions: permissions || {}
    }
  });
};

export const getProjectRoles = async (projectId) => {
  return await prisma.project_roles.findMany({
    where: { project_id: projectId }
  });
};

export const deleteProjectRole = async (roleId) => {
  return await prisma.project_roles.delete({
    where: { id: roleId }
  });
};
