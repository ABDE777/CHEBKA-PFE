import { Prisma } from '@prisma/client';
import prisma from '../../database/prisma.js';

const buildDocumentFilter = (documentIds) =>
  documentIds.length
    ? Prisma.sql`AND d.id IN (${Prisma.join(documentIds.map((id) => Prisma.sql`${id}::uuid`))})`
    : Prisma.empty;

const getStructuredCvData = async (userId, documentIds = []) => {
  try {
    const documentFilter = buildDocumentFilter(documentIds);

    return await prisma.$queryRaw`
      SELECT
        csd.document_id,
        csd.extracted_skills,
        csd.extracted_experience,
        csd.extracted_education,
        csd.raw_text,
        csd.parsed_at,
        d.original_filename
      FROM cv_structured_data csd
      JOIN documents d ON d.id = csd.document_id
      WHERE d.owner_user_id = ${userId}
      ${documentFilter}
      ORDER BY csd.parsed_at DESC
      LIMIT 5
    `;
  } catch (error) {
    console.error('Failed to read structured CV data:', error);
    return [];
  }
};

const getTopSkills = (entries) => {
  const skills = new Set();

  entries.forEach((entry) => {
    const extractedSkills = Array.isArray(entry.extracted_skills) ? entry.extracted_skills : [];
    extractedSkills.forEach((skill) => {
      const name = typeof skill === 'string' ? skill : skill?.name;
      if (name) {
        skills.add(name);
      }
    });
  });

  return Array.from(skills).slice(0, 8);
};

const getExperienceCount = (entries) =>
  entries.reduce((count, entry) => count + (Array.isArray(entry.extracted_experience) ? entry.extracted_experience.length : 0), 0);

const getEducationCount = (entries) =>
  entries.reduce((count, entry) => count + (Array.isArray(entry.extracted_education) ? entry.extracted_education.length : 0), 0);

const getRelevantEvidence = (context) =>
  (context || '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('[Source'))
    .slice(0, 4);

const buildSuggestions = (question, evidence, topSkills) => {
  const normalizedQuestion = question.toLowerCase();

  if (normalizedQuestion.includes('skill')) {
    return topSkills.length
      ? `Top skills detected in your resume: ${topSkills.join(', ')}.`
      : 'I could not confidently extract named skills yet, so re-running analysis on a cleaner resume version may help.';
  }

  if (normalizedQuestion.includes('experience')) {
    return evidence.length
      ? `The strongest experience signals I found are:\n- ${evidence.join('\n- ')}`
      : 'I found processed resume content, but I need clearer work-experience sections to summarize them accurately.';
  }

  if (normalizedQuestion.includes('education')) {
    return evidence.length
      ? `Education-related evidence from your resume:\n- ${evidence.join('\n- ')}`
      : 'I could not find enough education details in the processed resume content.';
  }

  if (
    normalizedQuestion.includes('improve') ||
    normalizedQuestion.includes('better') ||
    normalizedQuestion.includes('review')
  ) {
    const quantifiedImpact = evidence.some((line) => /\d/.test(line));
    return [
      'Here are practical resume improvements based on the processed content:',
      quantifiedImpact
        ? '- Keep the quantified achievements you already have and move the strongest ones closer to the top.'
        : '- Add measurable impact where possible, such as metrics, scope, team size, or outcomes.',
      '- Use concise bullet points that start with action verbs.',
      topSkills.length ? `- Surface your core skills early: ${topSkills.slice(0, 5).join(', ')}.` : '- Add a clearer technical skills section.',
    ].join('\n');
  }

  return evidence.length
    ? `Based on your processed resume, here are the most relevant points:\n- ${evidence.join('\n- ')}`
    : 'I found processed resume data, but I need a more specific question to answer it well.';
};

export const processUserQuery = async (userId, userMessage, options = {}) => {
  const { context = '', documentIds = [] } = options;
  const structuredEntries = await getStructuredCvData(userId, documentIds);
  const topSkills = getTopSkills(structuredEntries);
  const evidence = getRelevantEvidence(context);
  const experienceCount = getExperienceCount(structuredEntries);
  const educationCount = getEducationCount(structuredEntries);

  if (!context && structuredEntries.length === 0) {
    return [
      "I couldn't find processed resume content yet.",
      'Upload a resume, run AI analysis, and then ask again so I can answer from your document data.',
    ].join(' ');
  }

  const summaryParts = [];
  if (topSkills.length) {
    summaryParts.push(`skills: ${topSkills.slice(0, 5).join(', ')}`);
  }
  if (experienceCount) {
    summaryParts.push(`experience entries: ${experienceCount}`);
  }
  if (educationCount) {
    summaryParts.push(`education entries: ${educationCount}`);
  }

  const answer = buildSuggestions(userMessage, evidence, topSkills);

  return summaryParts.length
    ? `${answer}\n\nResume snapshot: ${summaryParts.join(' | ')}.`
    : answer;
};
