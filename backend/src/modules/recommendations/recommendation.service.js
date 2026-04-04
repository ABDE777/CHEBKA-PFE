import prisma from '../../database/prisma.js';
import { generateEmbedding } from '../documents/document.matching.js';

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

  // 2. Hybrid Matching: Semantic + Exact Skills
  const userText = `${user.profiles?.headline} ${user.profiles?.bio} ${user.user_skills.map(s => s.skills.name).join(' ')}`;
  const userEmbedding = await generateEmbedding(userText); // local transformer

  // Search for the most relevant jobs using pgvector distance <=>
  const semanticJobs = await prisma.$queryRaw`
    SELECT jo.*, 1 - (dc.embedding <=> ${userEmbedding}::vector) as semantic_score
    FROM job_offers jo
    JOIN documents d ON d.related_entity_id = jo.id AND d.related_entity_type = 'job_offer'
    JOIN document_chunks dc ON dc.document_id = d.id
    WHERE jo.status = 'published'
    ORDER BY dc.embedding <=> ${userEmbedding}::vector
    LIMIT ${limit}
  `;

  return semanticJobs.map(job => ({
    ...job,
    matchScore: Math.round(job.semantic_score * 100)
  }));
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
