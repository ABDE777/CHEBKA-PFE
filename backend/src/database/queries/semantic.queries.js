const findSimilarChunksQuery = async (prisma, queryEmbedding, limit = 10, offset = 0) => {
    // Expects queryEmbedding to be a formatted array string like '[0.1, 0.2, ...]'
    return prisma.$queryRaw`
        SELECT * FROM match_document_chunks(${queryEmbedding}::vector, ${limit});
    `;
};

const matchCVToJobQuery = async (prisma, cvVector, jobDescriptionVector) => {
    throw new Error('Not implemented');
};

module.exports = { findSimilarChunksQuery, matchCVToJobQuery };
