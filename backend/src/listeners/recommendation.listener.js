import appEmitter, { APP_EVENTS } from '../config/events.js';
import * as userJobEngine from '../modules/recommendations/engines/userJob.engine.js';
import prisma from '../database/prisma.js';

/**
 * Handle recommendation:refresh event
 * Re-computes matching scores in the background.
 */
appEmitter.on(APP_EVENTS.RECOMMENDATION_NEEDED, async (data) => {
  const { userId, jobId } = data;
  console.log(`[Event-Bus] Refreshing recommendations for ${userId || jobId}...`);

  try {
    if (userId) {
      // Find all published jobs and re-match
      const user = await prisma.users.findUnique({
        where: { id: userId },
        include: { profiles: true, user_skills: { include: { skills: true } } }
      });
      
      const jobs = await prisma.job_offers.findMany({
        where: { status: 'published' },
        include: { job_offer_skills: { include: { skills: true } } }
      });

      for (const job of jobs) {
        const score = await userJobEngine.matchUserToJob(user, job);
        await prisma.recommendations.upsert({
          where: {
            user_id_related_item_id: {
              user_id: user.id,
              related_item_id: job.id
            }
          },
          update: { score, updated_at: new Date() },
          create: {
            user_id: user.id,
            related_item_id: job.id,
            related_item_type: 'job_offer',
            score
          }
        });
      }
    }

    console.log(`[Event-Bus] Recommendations successfully updated.`);
    
  } catch (error) {
    console.error(`[Event-Bus] Recommendation engine refresh failed:`, error);
  }
});
