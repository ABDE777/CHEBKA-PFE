import { Prisma } from '@prisma/client';
import prisma from '../../database/prisma.js';
import { generateEmbedding } from '../documents/document.matching.js';
import { buildDocumentDisplayName } from '../documents/documentNaming.js';

const normalizeOptions = (options) => {
  if (typeof options === 'number') {
    return { limit: options, documentIds: [] };
  }

  return {
    limit: options?.limit || 5,
    documentIds: options?.documentIds || [],
  };
};

const buildDocumentFilter = (documentIds) =>
  documentIds.length
    ? Prisma.sql`AND d.id IN (${Prisma.join(documentIds.map((id) => Prisma.sql`${id}::uuid`))})`
    : Prisma.empty;

export const retrieveContext = async (query, userId, options = {}) => {
  const { limit, documentIds } = normalizeOptions(options);

  try {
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
  } catch (error) {
    console.error('RAG retrieval error:', error);
    return [];
  }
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
    });
    return sources;
  }, []);
};
