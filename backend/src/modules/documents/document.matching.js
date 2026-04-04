import { pipeline } from '@xenova/transformers';

let embedder;

/**
 * Lazy loads the embedding pipeline from Transformers.js
 * Uses a lightweight model (all-MiniLM-L6-v2) for speed and memory efficiency
 */
const getEmbedder = async () => {
  if (!embedder) {
    console.log('Loading local embedding model...');
    embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  return embedder;
};

/**
 * Generates an embedding vector for a given piece of text
 * @param {string} text 
 */
export const generateEmbedding = async (text) => {
  try {
    const extractor = await getEmbedder();
    const output = await extractor(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
  } catch (error) {
    console.error('Embedding error:', error);
    throw new Error('Failed to generate embedding');
  }
};

/**
 * Computes cosine similarity between two vectors (fallback if pgvector is not used)
 */
export const cosineSimilarity = (vecA, vecB) => {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};
