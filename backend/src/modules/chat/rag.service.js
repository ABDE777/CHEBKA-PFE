import prisma from '../../database/prisma.js';
import { generateEmbedding } from '../documents/document.matching.js';

/**
 * Retrieves relevant document chunks for a given query and user
 * This is the CORE of the RAG (Retrieval-Augmented Generation) system.
 * @param {string} query - The user's question or search term
 * @param {string} userId - ID of the user requesting info (data isolation)
 * @param {number} limit - Number of context chunks to retrieve
 */
export const retrieveContext = async (query, userId, limit = 5) => {
  try {
    const queryEmbedding = await generateEmbedding(query);

    // native pgvector query using <=> (cosine distance)
    // We filter by owner_user_id to ensure zero data leakage between users
    const chunks = await prisma.$queryRaw`
      SELECT dc.content, 1 - (dc.embedding <=> ${queryEmbedding}::vector) as similarity
      FROM document_chunks dc
      JOIN documents d ON d.id = dc.document_id
      WHERE d.owner_user_id = ${userId}
      ORDER BY dc.embedding <=> ${queryEmbedding}::vector
      LIMIT ${limit}
    `;

    return chunks;
  } catch (error) {
    console.error('RAG Retrieval error:', error);
    throw new Error('Failed to retrieve context for RAG');
  }
};

/**
 * Formats retrieved chunks into a single context string for an LLM prompt
 */
export const formatContextForPrompt = (chunks) => {
  if (!chunks || chunks.length === 0) return "Aucun document pertinent trouvé pour cette requête.";
  
  return chunks
    .map((c, i) => `[Document fragment #${i+1} (Score: ${Math.round(c.similarity * 100)}%)]: ${c.content}`)
    .join('\n\n');
};
