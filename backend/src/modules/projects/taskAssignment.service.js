import prisma from '../../database/prisma.js';

/**
 * Assigns a user to a specific task
 */
export const assignTask = async (taskFunctionId, userId, assignedBy) => {
  return await prisma.task_assignments.create({
    data: {
      task_function_id: taskFunctionId,
      assignee_id: userId,
      assigned_by: assignedBy,
      status: 'assigned'
    }
  });
};

/**
 * Updates an assignment status (e.g. accepted, in_progress, completed)
 */
export const updateAssignmentStatus = async (taskFunctionId, userId, status) => {
  return await prisma.task_assignments.update({
    where: {
      task_function_id_assignee_id: {
        task_function_id: taskFunctionId,
        assignee_id: userId
      }
    },
    data: {
      status,
      completed_at: status === 'completed' ? new Date() : null
    }
  });
};

/**
 * Removes an assignment
 */
export const removeAssignment = async (taskFunctionId, userId) => {
  return await prisma.task_assignments.delete({
    where: {
      task_function_id_assignee_id: {
        task_function_id: taskFunctionId,
        assignee_id: userId
      }
    }
  });
};
