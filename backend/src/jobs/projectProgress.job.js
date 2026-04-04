import prisma from '../database/prisma.js';

/**
 * Calculates and updates the automatic progress percentage for a project
 */
export const updateProjectProgressJob = async (projectId) => {
  try {
    const project = await prisma.projects.findUnique({
      where: { id: projectId },
      include: {
        progress_items: {
          include: {
            task_functions: true
          }
        }
      }
    });

    if (!project) return;

    let totalTasks = 0;
    let completedTasks = 0;

    project.progress_items.forEach(milestone => {
      milestone.task_functions.forEach(task => {
        totalTasks++;
        if (task.status === 'completed') {
          completedTasks++;
        }
      });
    });

    const progressPct = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    await prisma.projects.update({
      where: { id: projectId },
      data: { progress_pct: progressPct }
    });

    console.log(`[Job:ProjectProgress] Updated project ${projectId} to ${progressPct}%`);
  } catch (error) {
    console.error(`[Job:ProjectProgress] Failed for project ${projectId}:`, error);
  }
};
