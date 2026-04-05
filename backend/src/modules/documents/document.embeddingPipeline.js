import { chunkText } from './document.chunker.js';
import { batchEmbed } from './document.embedding.js';
import prisma from '../../database/prisma.js';

/**
 * Processes a document after OCR: chunks text, generates embeddings, stores in database
 * @param {string} documentId 
 * @param {string} text - Extracted text from OCR
 */
export const processEmbeddings = async (documentId, text) => {
  if (!text || text.trim().length === 0) {
    console.log(`No text to embed for document ${documentId}`);
    await prisma.documents.update({
      where: { id: documentId },
      data: { embedding_status: 'failed' }
    });
    return { success: false, reason: 'No text to embed' };
  }

  try {
    // 1. Chunk the text
    const chunks = chunkText(text, 500, 100); // 500 chars with 100 overlap
    console.log(`Created ${chunks.length} chunks for document ${documentId}`);

    // 2. Generate embeddings for all chunks
    const embeddings = await batchEmbed(chunks);
    console.log(`Generated ${embeddings.length} embeddings for document ${documentId}`);

    // 3. Delete existing chunks for this document (if reprocessing)
    await prisma.document_chunks.deleteMany({
      where: { document_id: documentId }
    });

    // 4. Store chunks with embeddings
    const chunkRecords = chunks.map((content, index) => ({
      document_id: documentId,
      chunk_index: index,
      content,
      token_count: Math.ceil(content.split(/\s+/).length * 1.3), // Rough token estimate
      embedding: `[${embeddings[index].join(',')}]` // Format as pgvector string
    }));

    // Insert in batches to avoid query size limits
    const BATCH_SIZE = 50;
    for (let i = 0; i < chunkRecords.length; i += BATCH_SIZE) {
      const batch = chunkRecords.slice(i, i + BATCH_SIZE);
      await prisma.$executeRawUnsafe(
        `INSERT INTO document_chunks (id, document_id, chunk_index, content, token_count, embedding, created_at)
         VALUES ${batch.map(() => '(gen_random_uuid(), $1, $2, $3, $4, $5::vector, NOW())').join(', ')}
         ON CONFLICT (document_id, chunk_index) DO UPDATE SET content = EXCLUDED.content, embedding = EXCLUDED.embedding`,
        ...batch.flatMap(r => [r.document_id, r.chunk_index, r.content, r.token_count, r.embedding])
      );
    }

    // Simpler approach: insert one by one using Prisma
    for (const record of chunkRecords) {
      await prisma.$executeRaw`
        INSERT INTO document_chunks (id, document_id, chunk_index, content, token_count, embedding, created_at)
        VALUES (gen_random_uuid(), ${record.document_id}, ${record.chunk_index}, ${record.content}, ${record.token_count}, ${record.embedding}::vector, NOW())
        ON CONFLICT (document_id, chunk_index) DO UPDATE SET content = EXCLUDED.content, embedding = EXCLUDED.embedding
      `;
    }

    // 5. Update document status
    await prisma.documents.update({
      where: { id: documentId },
      data: { embedding_status: 'completed' }
    });

    console.log(`Embedding pipeline completed for document ${documentId}`);
    return { success: true, chunksCreated: chunks.length };

  } catch (error) {
    console.error('Embedding pipeline error:', error);
    await prisma.documents.update({
      where: { id: documentId },
      data: { embedding_status: 'failed' }
    });
    return { success: false, error: error.message };
  }
};
