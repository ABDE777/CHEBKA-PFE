import { parseDocument } from '../modules/documents/document.parser.js';
import { chunkText } from '../modules/documents/document.chunker.js';
import { getEmbedding } from '../modules/documents/document.embedding.js';
import prisma from '../database/prisma.js';

/**
 * Worker logic for document processing
 * This is meant to be called by a worker or an event listener.
 */
export const processDocumentJob = async (documentId, filePath, mimeType) => {
  try {
    const text = await parseDocument(filePath, mimeType);
    const chunks = chunkText(text);

    for (const content of chunks) {
      const embedding = await getEmbedding(content);
      await prisma.document_chunks.create({
        data: {
          document_id: documentId,
          content,
          embedding
        }
      });
    }
  } catch (error) {
    console.error(`[Job:DocumentEmbedding] Failed for doc ${documentId}:`, error);
    throw error;
  }
};
