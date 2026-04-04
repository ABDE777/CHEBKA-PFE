import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Adds a new member to a project
 */
export const addMember = async (projectId, userId, roleId) => {
  return await prisma.project_members.create({
    data: {
      project_id: projectId,
      user_id: userId,
      role_id: roleId
    }
  });
};

/**
 * Removes a member from a project
 */
export const removeMember = async (projectId, userId) => {
  return await prisma.project_members.delete({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId
      }
    }
  });
};

/**
 * Lists all members of a project
 */
export const getProjectMembers = async (projectId) => {
  return await prisma.project_members.findMany({
    where: { project_id: projectId },
    include: {
      users: { include: { profiles: true } },
      project_roles: true
    }
  });
};
