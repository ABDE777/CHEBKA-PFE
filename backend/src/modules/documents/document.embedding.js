import { generateEmbedding } from './document.matching.js';

/**
 * Higher-level abstraction for vector generation.
 * Can be extended to support multiple models or caching later.
 */
export const getEmbedding = async (text) => {
  return await generateEmbedding(text);
};

export const batchEmbed = async (texts) => {
  return await Promise.all(texts.map(t => getEmbedding(t)));
};
