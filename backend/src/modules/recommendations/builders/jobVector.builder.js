import { generateEmbedding } from '../../documents/document.matching.js';

/**
 * Builds a dense vector representing a job offer
 * (Title + Description + Required Skills)
 */
export const buildJobVector = async (job) => {
  const text = `${job.title} ${job.description} ${job.job_offer_skills?.map(s => s.skills.name).join(' ')}`;
  return await generateEmbedding(text);
};
