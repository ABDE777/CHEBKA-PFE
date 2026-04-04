import appEmitter, { APP_EVENTS } from '../config/events.js';
import { updateProjectProgressJob } from '../jobs/projectProgress.job.js';

/**
 * Handle progress related events
 * Triggers re-calculation of project completion percentage.
 */
appEmitter.on(APP_EVENTS.TASK_COMPLETED, async (data) => {
  const { projectId } = data;
  console.log(`[Event-Bus] Task completed in project ${projectId}. Triggering progress re-calculation...`);
  
  await updateProjectProgressJob(projectId);
});

appEmitter.on(APP_EVENTS.PROJECT_CREATED, async (data) => {
  const { projectId } = data;
  console.log(`[Event-Bus] Project ${projectId} created. Initialization...`);
  
  await updateProjectProgressJob(projectId);
});
