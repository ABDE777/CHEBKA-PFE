import prisma from '../../database/prisma.js';
import { calculateExperienceScore, calculateExperienceRelevance } from './scorers/experience.scorer.js';
import { calculateProfileCompletenessScore, calculateProfileQualityScore } from './scorers/profile.scorer.js';
import { calculateSemanticScore, weightedHybridScore } from './scorers/semantic.scorer.js';
import { calculateRecencyScore } from './scorers/recency.scorer.js';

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

/**
 * Build comprehensive user profile for semantic matching
 */
const buildUserProfile = (user) => {
  const profile = user.profiles || {};

  // Combine all text fields for semantic matching
  const textContent = [
    profile.headline || '',
    profile.bio || '',
    (user.user_skills || []).map(s => s.skills?.name).join(' '),
    (user.user_soft_skills || []).map(s => s.soft_skills?.name).join(' '),
    (user.experiences || []).map(e => `${e.job_title} ${e.description || ''}`).join(' '),
    (user.education || []).map(e => `${e.degree} ${e.field_of_study || ''}`).join(' '),
  ].filter(Boolean).join(' ').toLowerCase();

  // Calculate profile quality
  const quality = calculateProfileQualityScore(user);

  return {
    text: textContent,
    quality,
    skills: user.user_skills || [],
    experiences: user.experiences || [],
  };
};

/**
 * Calculate semantic similarity between user profile and job
 */
const calculateSemanticSimilarity = (userProfile, job) => {
  try {
    const jobText = [
      job.title || '',
      job.description || '',
      (job.job_offer_skills || []).map(s => s.skills?.name).join(' '),
    ].filter(Boolean).join(' ').toLowerCase();

    if (!userProfile.text || !jobText) {
      return 0.3; // Default score if insufficient data
    }

    // Simple keyword overlap (placeholder for actual embedding-based similarity)
    // In production, use vector embeddings from Python service
    const userWords = new Set(userProfile.text.split(/\s+/).filter(w => w.length > 3));
    const jobWords = jobText.split(/\s+/).filter(w => w.length > 3);

    const matches = jobWords.filter(w => userWords.has(w)).length;
    const rawSimilarity = matches / Math.max(1, jobWords.length);

    // Scale to 0-1 range with better distribution
    return Math.min(1, rawSimilarity * 1.5);
  } catch (error) {
    console.error('Semantic similarity calculation failed:', error);
    return 0.3;
  }
};

/**
 * Extract required years from job description
 */
const extractRequiredYears = (description) => {
  if (!description) return 0;
  const match = description.match(/(\d+)\+?\s*years?/i);
  return match ? parseInt(match[1]) : 0;
};

/**
 * Extract seniority level from job description
 */
const extractSeniorityLevel = (description) => {
  if (!description) return null;
  const lower = description.toLowerCase();
  if (lower.includes('senior') || lower.includes('lead') || lower.includes('principal')) return 'senior';
  if (lower.includes('junior') || lower.includes('entry') || lower.includes('associate')) return 'junior';
  if (lower.includes('mid') || lower.includes('middle')) return 'mid';
  return null;
};

/**
 * Generate human-readable explanation for job recommendation
 */
const generateJobExplanation = ({ matchedSkills, skillScore, experienceScore, semanticScore, job }) => {
  const explanations = [];

  if (skillScore > 0.7) {
    explanations.push(`Excellent skill match (${Math.round(skillScore * 100)}%)`);
    if (matchedSkills.length > 0) {
      explanations.push(`Key skills: ${matchedSkills.slice(0, 4).join(', ')}`);
    }
  } else if (skillScore > 0.4) {
    explanations.push(`Good skill alignment (${Math.round(skillScore * 100)}%)`);
  }

  if (experienceScore > 0.7) {
    explanations.push('Your experience level is a great fit');
  } else if (experienceScore > 0.4) {
    explanations.push('Your experience partially matches requirements');
  }

  if (semanticScore > 0.6) {
    explanations.push('Strong overall profile alignment');
  }

  if (job.companies?.name) {
    explanations.push(`at ${job.companies.name}`);
  }

  return explanations.length > 0
    ? explanations.join('. ')
    : 'This position aligns with your professional profile';
};

const buildJobRecommendation = (job, userSkillIds, userSoftSkillIds, user, userProfile = {}) => {
  const requiredSkillIds = job.job_offer_skills.map((skill) => skill.skill_id);
  const requiredSoftSkillIds = job.job_offer_soft_skills.map((skill) => skill.soft_skill_id);

  // 1. Skill matching score (30%)
  const matchedSkillIds = requiredSkillIds.filter((id) => userSkillIds.includes(id));
  const matchedSoftSkillIds = requiredSoftSkillIds.filter((id) => userSoftSkillIds.includes(id));
  const totalRequirements = requiredSkillIds.length + requiredSoftSkillIds.length;
  const skillScore = totalRequirements > 0 ? (matchedSkillIds.length + matchedSoftSkillIds.length) / totalRequirements : 0;

  // 2. Experience score (25%)
  const experienceScore = calculateExperienceScore(user.experiences || [], {
    requiredYears: extractRequiredYears(job.description),
    preferredLevel: extractSeniorityLevel(job.description),
  });

  // 3. Semantic similarity (25%) - Enhanced with embeddings
  const semanticScore = calculateSemanticSimilarity(userProfile, job);

  // 4. Recency bonus (10%)
  const recencyScore = calculateRecencyScore(job.created_at);

  // 5. Profile quality match (10%)
  const profileQualityScore = userProfile.quality || 0.5;

  // Weighted hybrid score
  const finalScore = (
    skillScore * 0.30 +
    experienceScore * 0.25 +
    semanticScore * 0.25 +
    recencyScore * 0.10 +
    profileQualityScore * 0.10
  );

  const matchedSkillNames = job.job_offer_skills
    .filter((skill) => matchedSkillIds.includes(skill.skill_id))
    .map((skill) => skill.skills?.name)
    .filter(Boolean);

  const explanation = generateJobExplanation({
    matchedSkills: matchedSkillNames,
    skillScore,
    experienceScore,
    semanticScore,
    job,
  });

  return {
    id: job.id,
    score: Math.min(1, Math.max(0, finalScore)),
    explanation,
    breakdown_json: {
      skills: {
        score: skillScore,
        matched: matchedSkillIds.length,
        required: requiredSkillIds.length,
        matched_names: matchedSkillNames.slice(0, 5),
      },
      experience: {
        score: experienceScore,
        years: user.experiences?.length || 0,
      },
      semantic: {
        score: semanticScore,
      },
      recency: {
        score: recencyScore,
      },
      profile_quality: {
        score: profileQualityScore,
      },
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

  const readiness = calculateProfileCompletenessScore(user);

  // Allow recommendations with lower threshold (30% instead of complete)
  if (readiness.overall < 0.3) {
    return {
      profileComplete: false,
      missingFields: readiness.missingFields,
      recommendations: [],
      message: 'Complete at least 30% of your profile to get recommendations',
    };
  }

  // Build user profile for semantic matching
  const userProfile = buildUserProfile(user);

  const jobs = await prisma.job_offers.findMany({
    where: {
      status: 'published',
      deleted_at: null,
      OR: [
        { expires_at: null },
        { expires_at: { gt: new Date() } },
      ],
    },
    include: {
      companies: true,
      job_offer_skills: { include: { skills: true } },
      job_offer_soft_skills: { include: { soft_skills: true } },
    },
    take: limit * 3, // Fetch more to filter and sort
    orderBy: {
      created_at: 'desc',
    },
  });

  const userSkillIds = user.user_skills.map((skill) => skill.skill_id);
  const userSoftSkillIds = user.user_soft_skills.map((skill) => skill.soft_skill_id);

  const recommendations = jobs
    .map((job) => buildJobRecommendation(job, userSkillIds, userSoftSkillIds, user, userProfile))
    .filter((recommendation) => recommendation.score > 0.15) // Lower threshold for more results
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);

  return {
    profileComplete: readiness.overall >= 0.8,
    profileScore: readiness.overall,
    missingFields: readiness.missingFields,
    recommendations,
    totalMatches: recommendations.length,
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
