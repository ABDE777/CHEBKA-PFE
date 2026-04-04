import appEmitter, { APP_EVENTS } from '../config/events.js';
import { parseDocument } from '../modules/documents/document.parser.js';
import { chunkText } from '../modules/documents/document.chunker.js';
import { getEmbedding } from '../modules/documents/document.embedding.js';
import prisma from '../database/prisma.js';

/**
 * Handle document:uploaded event
 * Automatically processes the document in the background.
 */
appEmitter.on(APP_EVENTS.DOCUMENT_UPLOADED, async (data) => {
  const { documentId, filePath, mimeType } = data;
  console.log(`[Event-Bus] Document ${documentId} uploaded. Starting background processing...`);

  try {
    // 1. Extract Text
    const text = await parseDocument(filePath, mimeType);
    
    // 2. Vectorize (Chunk into segments)
    const chunks = chunkText(text);
    
    // 3. Save chunks with embeddings to DB
    for (const content of chunks) {
      const embedding = await getEmbedding(content);
      await prisma.document_chunks.create({
        data: {
          document_id: documentId,
          content,
          embedding // pgvector will store this automatically as [v1, v2, ...]
        }
      });
    }

    console.log(`[Event-Bus] Document ${documentId} successfully processed.`);
    
    // 4. Trigger recommendation update
    appEmitter.emit(APP_EVENTS.RECOMMENDATION_NEEDED, { documentId });
    
  } catch (error) {
    console.error(`[Event-Bus] Background processing for ${documentId} failed:`, error);
  }
});
