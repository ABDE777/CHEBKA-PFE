/**
 * Native pgvector query to calculate cosine similarity between two vectors
 */
export const findSimilarChunksQuery = async (prisma, queryEmbedding, limit = 10) => {
    return prisma.$queryRaw`
        SELECT dc.content, 1 - (dc.embedding <=> ${queryEmbedding}::vector) as similarity
        FROM document_chunks dc
        ORDER BY dc.embedding <=> ${queryEmbedding}::vector
        LIMIT ${limit}
    `;
};

/**
 * Compares a CV vector with a Job Description vector
 */
export const matchCVToJobQuery = async (prisma, cvVector, jobVector) => {
    const result = await prisma.$queryRaw`
        SELECT 1 - (${cvVector}::vector <=> ${jobVector}::vector) as match_score
    `;
    return result[0]?.match_score || 0;
};
