import prisma from '../../database/prisma.js';
import { sendNotification } from '../notifications/notification.service.js';

export const toggleLike = async (userId, projectId) => {
  try {
    const existingLike = await prisma.project_likes.findUnique({
      where: {
        project_id_user_id: { project_id: projectId, user_id: userId }
      }
    });

    if (existingLike) {
      // Unlike - no notification needed
      return await prisma.project_likes.delete({ where: { id: existingLike.id } });
    }

    // Like - notify project owner
    const like = await prisma.project_likes.create({
      data: { project_id: projectId, user_id: userId },
      include: {
        projects: { select: { owner_user_id: true, title: true } },
      }
    });


  // Don't notify if user is liking their own project
  if (like.projects.owner_user_id !== userId) {
    await sendNotification(
      like.projects.owner_user_id,
      'project_liked',
      'Votre projet a été aimé !',
      `Quelqu'un a aimé votre projet "${like.projects.title}"`,
      { type: 'project', id: projectId }
    );
  }

  return like;
  } catch (error) {
    throw new Error('Project not found or invalid ID');
  }
};

export const addComment = async (userId, projectId, content) => {
  const comment = await prisma.project_comments.create({
    data: { project_id: projectId, user_id: userId, content },
    include: {
      users: { include: { profiles: true } },
      projects: { select: { owner_user_id: true, title: true } },
    }
  });

  // Notify the project owner about the new comment
  if (comment.projects.owner_user_id !== userId) {
    await sendNotification(
      comment.projects.owner_user_id,
      'project_commented',
      'Nouveau commentaire sur votre projet',
      `Quelqu'un a commenté votre projet "${comment.projects.title}"`,
      { type: 'project', id: projectId }
    );
  }

  // Remove the `projects` field from the response (internal use only)
  const { projects, ...commentResponse } = comment;
  return commentResponse;
};
