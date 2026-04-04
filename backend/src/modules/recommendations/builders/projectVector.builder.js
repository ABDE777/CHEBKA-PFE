import { generateEmbedding } from '../../documents/document.matching.js';

/**
 * Builds a dense vector representing a project
 * (Title + Description + Required Skills)
 */
export const buildProjectVector = async (project) => {
  const text = `${project.title} ${project.description} ${project.project_required_skills?.map(s => s.skills.name).join(' ')}`;
  return await generateEmbedding(text);
};
