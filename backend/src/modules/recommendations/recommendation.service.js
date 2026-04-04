import prisma from '../../database/prisma.js';

/**
 * Basic recommendation MVP matching users to jobs based on matching skills.
 * (In the full version, this will merge AI embeddings + SQL exact matches)
 */
export const getRecommendedJobsForUser = async (userId, limit = 10) => {
  // 1. Get user skills
  const user = await prisma.users.findUnique({
    where: { id: userId },
    include: {
      user_skills: { include: { skills: true } }
    }
  });

  if (!user || user.user_skills.length === 0) {
    // Fallback: return latest jobs
    return await prisma.job_offers.findMany({ take: limit, orderBy: { created_at: 'desc' }});
  }

  const userSkillIds = user.user_skills.map(us => us.skill_id);

  // 2. Find jobs that require those skills
  const recommendedJobs = await prisma.job_offers.findMany({
    where: {
      status: 'published',
      job_offer_skills: {
        some: { skill_id: { in: userSkillIds } }
      }
    },
    include: {
      companies: true,
      job_offer_skills: { include: { skills: true } }
    },
    take: limit
  });

  // Calculate mock score
  return recommendedJobs.map(job => {
    const jobSkillIds = job.job_offer_skills.map(js => js.skill_id);
    const matchCount = jobSkillIds.filter(id => userSkillIds.includes(id)).length;
    const score = Math.min(100, Math.round((matchCount / (jobSkillIds.length || 1)) * 100));

    return { ...job, matchScore: score };
  }).sort((a, b) => b.matchScore - a.matchScore);
};

export const getRecommendedCandidatesForJob = async (jobId, limit = 10) => {
  // 1. Get job skills
  const job = await prisma.job_offers.findUnique({
    where: { id: jobId },
    include: { job_offer_skills: true }
  });

  if (!job || job.job_offer_skills.length === 0) return [];

  const jobSkillIds = job.job_offer_skills.map(js => js.skill_id);

  // 2. Find users who have those skills
  const candidates = await prisma.users.findMany({
    where: {
      user_skills: {
        some: { skill_id: { in: jobSkillIds } }
      }
    },
    include: {
      profiles: true,
      user_skills: { include: { skills: true } }
    },
    take: limit
  });

  return candidates.map(candidate => {
    const userSkillIds = candidate.user_skills.map(us => us.skill_id);
    const matchCount = jobSkillIds.filter(id => userSkillIds.includes(id)).length;
    const score = Math.round((matchCount / jobSkillIds.length) * 100);

    return { ...candidate, matchScore: score };
  }).sort((a, b) => b.matchScore - a.matchScore);
};
