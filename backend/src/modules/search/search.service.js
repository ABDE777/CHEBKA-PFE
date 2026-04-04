import prisma from './search.repository.js'; // Assuming repository is used or we use prisma directly
import { generateEmbedding } from '../documents/document.matching.js';
import db from '../../database/prisma.js'; // fallback to prisma direct

/**
 * Global semantic search across users, jobs, and projects.
 * @param {string} query - Natural language search query
 * @param {number} limit - Results per category
 */
export const globalSemanticSearch = async (query, limit = 5) => {
  const embedding = await generateEmbedding(query);

  // 1. Semantic User Search (Profile headline/bio)
  const users = await db.$queryRaw`
    SELECT u.id, u.username, p.first_name, p.last_name, p.headline, 
           1 - (dc.embedding <=> ${embedding}::vector) as similarity
    FROM users u
    JOIN profiles p ON p.user_id = u.id
    JOIN documents d ON d.owner_user_id = u.id AND d.document_type = 'cv'
    JOIN document_chunks dc ON dc.document_id = d.id
    ORDER BY dc.embedding <=> ${embedding}::vector
    LIMIT ${limit}
  `;

  // 2. Semantic Job Search
  const jobs = await db.$queryRaw`
    SELECT jo.*, 1 - (dc.embedding <=> ${embedding}::vector) as similarity
    FROM job_offers jo
    JOIN documents d ON d.related_entity_id = jo.id AND d.related_entity_type = 'job_offer'
    JOIN document_chunks dc ON dc.document_id = d.id
    WHERE jo.status = 'published'
    ORDER BY dc.embedding <=> ${embedding}::vector
    LIMIT ${limit}
  `;

  // 3. Semantic Project Search
  const projects = await db.$queryRaw`
    SELECT p.*, 1 - (dc.embedding <=> ${embedding}::vector) as similarity
    FROM projects p
    JOIN documents d ON d.related_entity_id = p.id AND d.related_entity_type = 'project'
    JOIN document_chunks dc ON dc.document_id = d.id
    WHERE p.status = 'active'
    ORDER BY dc.embedding <=> ${embedding}::vector
    LIMIT ${limit}
  `;

  return { users, jobs, projects };
};
