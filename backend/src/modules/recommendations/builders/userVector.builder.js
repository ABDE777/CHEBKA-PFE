import { generateEmbedding } from '../../documents/document.matching.js';

/**
 * Builds a dense vector representing a user profile
 * (Headline + Bio + Skills)
 */
export const buildUserVector = async (user) => {
  const text = `${user.profiles?.headline} ${user.profiles?.bio} ${user.user_skills?.map(s => s.skills.name).join(' ')}`;
  return await generateEmbedding(text);
};
