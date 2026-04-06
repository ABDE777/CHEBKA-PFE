import { Prisma } from '@prisma/client';
import prisma from '../../database/prisma.js';
import { generateEmbedding } from '../documents/document.matching.js';
import { buildDocumentDisplayName } from '../documents/documentNaming.js';

const normalizeOptions = (options) => {
  if (typeof options === 'number') {
    return { limit: options, documentIds: [], useHybrid: true };
  }

  return {
    limit: options?.limit || 5,
    documentIds: options?.documentIds || [],
    useHybrid: options?.useHybrid !== false, // Default to hybrid search
    rerank: options?.rerank !== false,
  };
};

const buildDocumentFilter = (documentIds) =>
  documentIds.length
    ? Prisma.sql`AND d.id IN (${Prisma.join(documentIds.map((id) => Prisma.sql`${id}::uuid`))})`
    : Prisma.empty;

export const retrieveContext = async (query, userId, options = {}) => {
  const { limit, documentIds, useHybrid, rerank } = normalizeOptions(options);

  try {
    if (useHybrid) {
      // Hybrid search: Combine vector + keyword search
      return await hybridSearch(query, userId, documentIds, limit, rerank);
    }

    // Pure vector search (fallback)
    return await vectorSearch(query, userId, documentIds, limit);
  } catch (error) {
    console.error('RAG retrieval error:', error);
    return [];
  }
};

/**
 * Hybrid search combining vector similarity and keyword matching
 */
const hybridSearch = async (query, userId, documentIds, limit, rerank = true) => {
  const queryEmbedding = await generateEmbedding(query);
  const documentFilter = buildDocumentFilter(documentIds);

  // Get vector similarity results
  const vectorResults = await prisma.$queryRaw`
    SELECT
      dc.document_id,
      dc.chunk_index,
      d.original_filename,
      d.stored_filename,
      dc.content,
      1 - (dc.embedding <=> ${queryEmbedding}::vector) AS vector_score
    FROM document_chunks dc
    JOIN documents d ON d.id = dc.document_id
    WHERE d.owner_user_id = ${userId}
    ${documentFilter}
    ORDER BY dc.embedding <=> ${queryEmbedding}::vector
    LIMIT ${limit * 2}
  `;

  // Get keyword search results (full-text search)
  const keywordResults = await prisma.$queryRaw`
    SELECT
      dc.document_id,
      dc.chunk_index,
      d.original_filename,
      d.stored_filename,
      dc.content,
      ts_rank(
        to_tsvector('english', dc.content),
        plainto_tsquery('english', ${query})
      ) AS keyword_score
    FROM document_chunks dc
    JOIN documents d ON d.id = dc.document_id
    WHERE d.owner_user_id = ${userId}
      AND to_tsvector('english', dc.content) @@ plainto_tsquery('english', ${query})
    ${documentFilter}
    ORDER BY keyword_score DESC
    LIMIT ${limit * 2}
  `;

  // Combine and rerank results
  const combinedResults = combineAndRerank(vectorResults, keywordResults, rerank);

  // Add similarity field for compatibility
  return combinedResults.slice(0, limit).map(result => ({
    ...result,
    similarity: result.final_score,
  }));
};

/**
 * Pure vector search (fallback method)
 */
const vectorSearch = async (query, userId, documentIds, limit) => {
  const queryEmbedding = await generateEmbedding(query);
  const documentFilter = buildDocumentFilter(documentIds);

  const chunks = await prisma.$queryRaw`
    SELECT
      dc.document_id,
      d.original_filename,
      d.stored_filename,
      dc.content,
      1 - (dc.embedding <=> ${queryEmbedding}::vector) AS similarity
    FROM document_chunks dc
    JOIN documents d ON d.id = dc.document_id
    WHERE d.owner_user_id = ${userId}
    ${documentFilter}
    ORDER BY dc.embedding <=> ${queryEmbedding}::vector
    LIMIT ${limit}
  `;

  return chunks;
};

/**
 * Combine vector and keyword results with reranking
 */
const combineAndRerank = (vectorResults, keywordResults, rerank = true) => {
  // Create a map to store combined scores
  const chunkMap = new Map();

  // Add vector results
  vectorResults.forEach((result, idx) => {
    const key = `${result.document_id}-${result.chunk_index}`;
    chunkMap.set(key, {
      ...result,
      vector_score: result.vector_score,
      keyword_score: 0,
      final_score: result.vector_score,
    });
  });

  // Add/update with keyword results
  keywordResults.forEach((result, idx) => {
    const key = `${result.document_id}-${result.chunk_index}`;
    const existing = chunkMap.get(key);

    if (existing) {
      // Chunk exists in both results - update with keyword score
      existing.keyword_score = result.keyword_score;
    } else {
      // New chunk from keyword search
      chunkMap.set(key, {
        ...result,
        vector_score: 0,
        keyword_score: result.keyword_score,
        final_score: result.keyword_score,
      });
    }
  });

  // Normalize scores to 0-1 range
  const results = Array.from(chunkMap.values());
  const maxVector = Math.max(...results.map(r => r.vector_score), 1);
  const maxKeyword = Math.max(...results.map(r => r.keyword_score), 1);

  results.forEach(result => {
    result.vector_score = result.vector_score / maxVector;
    result.keyword_score = result.keyword_score / maxKeyword;
  });

  // Calculate final score with weights
  if (rerank) {
    results.forEach(result => {
      // 60% vector, 40% keyword (adjustable)
      result.final_score = result.vector_score * 0.6 + result.keyword_score * 0.4;
    });
  }

  // Sort by final score
  return results.sort((a, b) => b.final_score - a.final_score);
};

export const getFallbackDocumentContext = async (userId, options = {}) => {
  const { limit, documentIds } = normalizeOptions(options);

  const documents = await prisma.documents.findMany({
    where: {
      owner_user_id: userId,
      parse_status: 'completed',
      extracted_text: {
        not: null,
      },
      ...(documentIds.length ? { id: { in: documentIds } } : {}),
    },
    select: {
      id: true,
      original_filename: true,
      stored_filename: true,
      mime_type: true,
      extracted_text: true,
      updated_at: true,
    },
    orderBy: {
      updated_at: 'desc',
    },
    take: limit,
  });

  return documents.map((document) => ({
    document_id: document.id,
    original_filename: document.original_filename,
    stored_filename: document.stored_filename,
    mime_type: document.mime_type,
    similarity: 0,
    content: document.extracted_text?.slice(0, 1200) || '',
  }));
};

export const formatContextForPrompt = (chunks) => {
  if (!chunks || chunks.length === 0) {
    return '';
  }

  return chunks
    .map((chunk, index) => {
      const similarity = typeof chunk.similarity === 'number' ? ` (${Math.round(chunk.similarity * 100)}%)` : '';
      return `[Source ${index + 1}: ${buildDocumentDisplayName(chunk)}${similarity}]\n${chunk.content}`;
    })
    .join('\n\n');
};

export const extractSources = (chunks) => {
  const seen = new Set();

  return (chunks || []).reduce((sources, chunk) => {
    if (!chunk?.document_id || seen.has(chunk.document_id)) {
      return sources;
    }

    seen.add(chunk.document_id);
    sources.push({
      documentId: chunk.document_id,
      filename: buildDocumentDisplayName(chunk),
      similarity: typeof chunk.similarity === 'number' ? Number(chunk.similarity) : null,
      vector_score: chunk.vector_score || null,
      keyword_score: chunk.keyword_score || null,
    });
    return sources;
  }, []);
};

/**
 * Get query intent classification for better search
 */
export const classifyQueryIntent = (query) => {
  const lowerQuery = query.toLowerCase();

  const intents = {
    skills: /skill|technology|tool|language|framework/i,
    experience: /experience|work|job|role|position/i,
    education: /education|degree|university|school|study/i,
    contact: /contact|email|phone|address|location/i,
    summary: /summary|overview|background|about/i,
    improvement: /improve|better|enhance|suggestion|review/i,
  };

  for (const [intent, pattern] of Object.entries(intents)) {
    if (pattern.test(lowerQuery)) {
      return intent;
    }
  }

  return 'general';
};

/**
 * Expand query with synonyms for better recall
 */
export const expandQuery = (query) => {
  const synonyms = {
    'js': 'javascript',
    'ts': 'typescript',
    'react': 'react.js reactjs',
    'node': 'node.js nodejs',
    'ml': 'machine learning',
    'ai': 'artificial intelligence',
    'cv': 'resume curriculum',
    'pfe': 'project end studies internship',
  };

  let expanded = query;
  Object.entries(synonyms).forEach(([abbr, full]) => {
    const regex = new RegExp(`\\b${abbr}\\b`, 'gi');
    expanded = expanded.replace(regex, full);
  });

  return expanded;
};
