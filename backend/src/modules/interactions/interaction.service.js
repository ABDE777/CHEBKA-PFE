import prisma from '../../database/prisma.js';

export const toggleLike = async (userId, projectId) => {
  const existingLike = await prisma.project_likes.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId
      }
    }
  });

  if (existingLike) {
    return await prisma.project_likes.delete({
      where: { id: existingLike.id }
    });
  }

  return await prisma.project_likes.create({
    data: { project_id: projectId, user_id: userId }
  });
};

export const addComment = async (userId, projectId, content) => {
  return await prisma.project_comments.create({
    data: {
      project_id: projectId,
      user_id: userId,
      content
    },
    include: {
      users: {
        include: { profiles: true }
      }
    }
  });
};
