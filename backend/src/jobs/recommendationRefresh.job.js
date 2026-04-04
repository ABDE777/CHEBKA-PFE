import * as userJobEngine from '../modules/recommendations/engines/userJob.engine.js';
import prisma from '../database/prisma.js';

/**
 * Worker logic for refreshing recommendations
 */
export const refreshRecommendationsJob = async (userId) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: userId },
      include: { profiles: true, user_skills: { include: { skills: true } } }
    });

    if (!user) return;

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
    
    console.log(`[Job:RecommendationRefresh] Successfully updated for user ${userId}`);
  } catch (error) {
    console.error(`[Job:RecommendationRefresh] Failed for user ${userId}:`, error);
  }
};
