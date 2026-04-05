import prisma from '../../database/prisma.js';

const PROFILE_REQUIREMENTS = [
  { key: 'headline', label: 'headline' },
  { key: 'bio', label: 'bio' },
];

const buildProfileReadiness = (user) => {
  const missingFields = [];

  PROFILE_REQUIREMENTS.forEach((field) => {
    if (!user.profiles?.[field.key]) {
      missingFields.push(field.label);
    }
  });

  if (!user.user_skills?.length) {
    missingFields.push('technical skills');
  }

  if (!user.experiences?.length) {
    missingFields.push('experience');
  }

  if (!user.education?.length) {
    missingFields.push('education');
  }

  if (!user.documents?.length) {
    missingFields.push('a processed resume');
  }

  return {
    profileComplete: missingFields.length === 0,
    missingFields,
  };
};

const buildJobRecommendation = (job, userSkillIds, userSoftSkillIds) => {
  const requiredSkillIds = job.job_offer_skills.map((skill) => skill.skill_id);
  const requiredSoftSkillIds = job.job_offer_soft_skills.map((skill) => skill.soft_skill_id);

  const matchedSkillIds = requiredSkillIds.filter((id) => userSkillIds.includes(id));
  const matchedSoftSkillIds = requiredSoftSkillIds.filter((id) => userSoftSkillIds.includes(id));

  const totalRequirements = requiredSkillIds.length + requiredSoftSkillIds.length;
  const totalMatched = matchedSkillIds.length + matchedSoftSkillIds.length;
  const score = totalRequirements > 0 ? totalMatched / totalRequirements : 0;

  const matchedSkillNames = job.job_offer_skills
    .filter((skill) => matchedSkillIds.includes(skill.skill_id))
    .map((skill) => skill.skills?.name)
    .filter(Boolean);

  const explanation = matchedSkillNames.length
    ? `You match ${matchedSkillNames.length} key skill${matchedSkillNames.length > 1 ? 's' : ''}: ${matchedSkillNames.slice(0, 4).join(', ')}.`
    : 'This job is relevant based on your profile, but your current skills only partially match the listed requirements.';

  return {
    id: job.id,
    score,
    explanation,
    breakdown_json: {
      skills_matched: matchedSkillIds.length,
      skills_required: requiredSkillIds.length,
      soft_skills_matched: matchedSoftSkillIds.length,
      soft_skills_required: requiredSoftSkillIds.length,
    },
    job_offers: job,
  };
};

const buildCandidateRecommendation = (candidate, jobSkillIds, jobSoftSkillIds) => {
  const candidateSkillIds = candidate.user_skills.map((skill) => skill.skill_id);
  const candidateSoftSkillIds = candidate.user_soft_skills.map((skill) => skill.soft_skill_id);

  const matchedSkillIds = jobSkillIds.filter((id) => candidateSkillIds.includes(id));
  const matchedSoftSkillIds = jobSoftSkillIds.filter((id) => candidateSoftSkillIds.includes(id));
  const totalRequirements = jobSkillIds.length + jobSoftSkillIds.length;
  const score = totalRequirements > 0 ? (matchedSkillIds.length + matchedSoftSkillIds.length) / totalRequirements : 0;

  const explanation = matchedSkillIds.length
    ? `Matches ${matchedSkillIds.length} required technical skill${matchedSkillIds.length > 1 ? 's' : ''} and ${matchedSoftSkillIds.length} soft skill${matchedSoftSkillIds.length !== 1 ? 's' : ''}.`
    : 'Profile is partially aligned, but the candidate is missing most of the required technical skills.';

  return {
    id: candidate.id,
    score,
    explanation,
    users: candidate,
  };
};

export const getRecommendedJobsForUser = async (userId, limit = 10) => {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    include: {
      profiles: true,
      user_skills: { include: { skills: true } },
      user_soft_skills: { include: { soft_skills: true } },
      experiences: true,
      education: true,
      documents: {
        where: {
          parse_status: 'completed',
        },
      },
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const readiness = buildProfileReadiness(user);
  if (!readiness.profileComplete) {
    return {
      ...readiness,
      recommendations: [],
    };
  }

  const jobs = await prisma.job_offers.findMany({
    where: {
      status: 'published',
      deleted_at: null,
    },
    include: {
      companies: true,
      job_offer_skills: { include: { skills: true } },
      job_offer_soft_skills: { include: { soft_skills: true } },
    },
    take: limit * 2,
    orderBy: {
      created_at: 'desc',
    },
  });

  const userSkillIds = user.user_skills.map((skill) => skill.skill_id);
  const userSoftSkillIds = user.user_soft_skills.map((skill) => skill.soft_skill_id);

  const recommendations = jobs
    .map((job) => buildJobRecommendation(job, userSkillIds, userSoftSkillIds))
    .filter((recommendation) => recommendation.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);

  return {
    ...readiness,
    recommendations,
  };
};

export const getRecommendedCandidatesForJob = async (jobId, limit = 10) => {
  const job = await prisma.job_offers.findUnique({
    where: { id: jobId },
    include: {
      job_offer_skills: true,
      job_offer_soft_skills: true,
    },
  });

  if (!job) {
    throw new Error('Job not found');
  }

  const jobSkillIds = job.job_offer_skills.map((skill) => skill.skill_id);
  const jobSoftSkillIds = job.job_offer_soft_skills.map((skill) => skill.soft_skill_id);

  if (!jobSkillIds.length && !jobSoftSkillIds.length) {
    return [];
  }

  const candidates = await prisma.users.findMany({
    where: {
      OR: [
        { user_skills: { some: { skill_id: { in: jobSkillIds } } } },
        { user_soft_skills: { some: { soft_skill_id: { in: jobSoftSkillIds } } } },
      ],
    },
    include: {
      profiles: true,
      user_skills: { include: { skills: true } },
      user_soft_skills: { include: { soft_skills: true } },
    },
    take: limit * 2,
  });

  return candidates
    .map((candidate) => buildCandidateRecommendation(candidate, jobSkillIds, jobSoftSkillIds))
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
};
