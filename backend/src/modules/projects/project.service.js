import prisma from '../../database/prisma.js';

export const createProject = async (userId, projectData) => {
  const { title, description, repoUrl, visibility, images } = projectData;

  return await prisma.projects.create({
    data: {
      owner_user_id: userId,
      title,
      description,
      visibility: visibility || 'public',
      status: 'published',
      // repoUrl would go here if added to schema, currently using description for it or adding it to profiles
      project_images: {
        create: images?.map(url => ({ url })) || []
      }
    },
    include: {
      project_images: true,
      users: true
    }
  });
};

export const getAllProjects = async (filters = {}) => {
  const { limit = 10, skip = 0, search } = filters;

  const where = {
    visibility: 'public',
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    })
  };

  return await prisma.projects.findMany({
    where,
    take: limit,
    skip: skip,
    orderBy: { created_at: 'desc' },
    include: {
      users: {
        include: { profiles: true }
      },
      project_images: true,
      _count: {
        select: { project_likes: true, project_comments: true }
      }
    }
  });
};

export const getProjectById = async (id) => {
  return await prisma.projects.findUnique({
    where: { id },
    include: {
      users: {
        include: { profiles: true }
      },
      project_images: true,
      project_comments: {
        include: {
          users: {
            include: { profiles: true }
          }
        },
        orderBy: { created_at: 'desc' }
      },
      _count: {
        select: { project_likes: true }
      }
    }
  });
};

export const addMember = async (projectId, userId, roleId = null) => {
  return await prisma.project_members.create({
    data: {
      project_id: projectId,
      user_id: userId,
      role_id: roleId,
      status: 'active'
    }
  });
};

