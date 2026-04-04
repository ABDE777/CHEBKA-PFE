import * as skillScorer from '../scorers/skill.scorer.js';
import * as semanticScorer from '../scorers/semantic.scorer.js';
import { buildUserVector } from '../builders/userVector.builder.js';
import { buildJobVector } from '../builders/jobVector.builder.js';

/**
 * Advanced matching between a User and a Job Offer.
 * Weighs Skills matching, Experience matching, and Semantic similarity.
 */
export const matchUserToJob = async (user, job) => {
  const sScore = skillScorer.calculateSkillScore(user.user_skills, job.job_offer_skills);
  
  // Semantic similarity
  const userVec = await buildUserVector(user);
  const jobVec = await buildJobVector(job);
  const semScore = semanticScorer.calculateSemanticScore(userVec, jobVec);
  
  // Final weighted score [0, 100]
  return Math.round(((sScore * 0.4) + (semScore * 0.6)) * 100);
};
