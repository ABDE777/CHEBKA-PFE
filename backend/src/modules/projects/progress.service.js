import prisma from '../../database/prisma.js';

/**
 * Creates a NEW progress item (milestone) for a project
 */
export const createProgressItem = async (projectId, title, description, dueDate) => {
  return await prisma.progress_items.create({
    data: {
      project_id: projectId,
      title,
      description,
      due_date: dueDate ? new Date(dueDate) : null,
      status: 'todo'
    }
  });
};

/**
 * Updates a milestone status
 */
export const updateProgressItemStatus = async (itemId, status) => {
  return await prisma.progress_items.update({
    where: { id: itemId },
    data: { status }
  });
};

/**
 * Lists all milestones for a project
 */
export const getProjectProgress = async (projectId) => {
  return await prisma.progress_items.findMany({
    where: { project_id: projectId },
    include: { task_functions: true },
    orderBy: { created_at: 'asc' }
  });
};
