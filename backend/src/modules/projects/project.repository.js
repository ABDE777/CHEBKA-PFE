import prisma from '../../database/prisma.js';

/**
 * Standard CRUD repositories for Projects
 */
export const findById = async (id) => {
  return await prisma.projects.findUnique({
    where: { id },
    include: {
      users: { include: { profiles: true } },
      project_images: true,
      project_members: { include: { users: { include: { profiles: true } } } },
      project_required_skills: { include: { skills: true } },
      _count: { select: { project_likes: true, project_comments: true } }
    }
  });
};

export const findByUserId = async (userId) => {
  return await prisma.projects.findMany({
    where: { owner_user_id: userId, deleted_at: null },
    include: { project_images: true }
  });
};

export const updateProjectProgress = async (projectId, progressPct) => {
  return await prisma.projects.update({
    where: { id: projectId },
    data: { progress_pct: progressPct }
  });
};

export const deleteProject = async (projectId) => {
  return await prisma.projects.update({
    where: { id: projectId },
    data: { deleted_at: new Date(), status: 'archived' }
  });
};
