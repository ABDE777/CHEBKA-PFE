import prisma from '../../database/prisma.js';

/**
 * Creates a NEW task (functionality) within a milestone
 */
export const createTaskFunction = async (progressItemId, title, description, dueDate) => {
  return await prisma.task_functions.create({
    data: {
      progress_item_id: progressItemId,
      title,
      description,
      due_date: dueDate ? new Date(dueDate) : null,
      status: 'todo'
    }
  });
};

/**
 * Updates a task status
 */
export const updateTaskStatus = async (taskId, status) => {
  return await prisma.task_functions.update({
    where: { id: taskId },
    data: { status }
  });
};

/**
 * Gets all tasks for a milestone
 */
export const getTasksByMilestone = async (progressItemId) => {
  return await prisma.task_functions.findMany({
    where: { progress_item_id: progressItemId },
    include: { task_assignments: { include: { users: true } } }
  });
};
