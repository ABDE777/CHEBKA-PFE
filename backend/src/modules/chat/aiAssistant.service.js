import { Prisma } from '@prisma/client';
import prisma from '../../database/prisma.js';

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'your', 'about', 'what', 'when', 'where',
  'how', 'why', 'can', 'are', 'is', 'was', 'were', 'have', 'has', 'had', 'into', 'their', 'there',
  'them', 'will', 'would', 'should', 'could', 'resume', 'cv', 'document', 'documents', 'please',
]);

const buildDocumentFilter = (documentIds) =>
  documentIds.length
    ? Prisma.sql`AND d.id IN (${Prisma.join(documentIds.map((id) => Prisma.sql`${id}::uuid`))})`
    : Prisma.empty;

const tokenize = (value) =>
  (value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));

const splitIntoSentences = (value) =>
  (value || '')
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 30);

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

  return Array.from(skills).slice(0, 10);
};

const rankSentences = (question, context) => {
  const questionTokens = tokenize(question);
  const sentences = splitIntoSentences(context);

  return sentences
    .map((sentence) => {
      const sentenceTokens = tokenize(sentence);
      const overlap = questionTokens.filter((token) => sentenceTokens.includes(token)).length;
      const score = overlap * 10 + Math.min(sentence.length / 60, 4);

      return {
        sentence,
        score,
      };
    })
    .filter((entry) => entry.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 5)
    .map((entry) => entry.sentence);
};

const summarizeExperience = (entries) => {
  const examples = [];

  entries.forEach((entry) => {
    const experiences = Array.isArray(entry.extracted_experience) ? entry.extracted_experience : [];
    experiences.forEach((experience) => {
      const title = experience?.title || experience?.position || experience?.role;
      const company = experience?.company || experience?.organization;
      const summary = experience?.description || experience?.summary;
      const line = [title, company].filter(Boolean).join(' at ');
      if (line) {
        examples.push(summary ? `${line}: ${summary}` : line);
      }
    });
  });

  return examples.slice(0, 3);
};

const summarizeEducation = (entries) => {
  const examples = [];

  entries.forEach((entry) => {
    const education = Array.isArray(entry.extracted_education) ? entry.extracted_education : [];
    education.forEach((item) => {
      const degree = item?.degree || item?.title;
      const school = item?.institution || item?.school;
      const line = [degree, school].filter(Boolean).join(' - ');
      if (line) {
        examples.push(line);
      }
    });
  });

  return examples.slice(0, 3);
};

const buildImprovementAdvice = (relevantSentences, topSkills) => {
  const hasMetrics = relevantSentences.some((sentence) => /\d/.test(sentence));

  return [
    'Here are the strongest resume improvements I would make from the current document:',
    hasMetrics
      ? '- Keep the quantified results you already have, and move the strongest ones closer to the top of the resume.'
      : '- Add measurable outcomes to your experience bullets, such as impact, speed, revenue, users, or team size.',
    '- Rewrite long paragraphs into short action-focused bullets.',
    topSkills.length
      ? `- Surface your core technical strengths earlier: ${topSkills.slice(0, 6).join(', ')}.`
      : '- Add a clearer technical skills section so matching systems can identify your strengths faster.',
    '- Make each experience entry clearly show role, company, dates, and achievements.',
  ].join('\n');
};

const buildAnswer = ({ question, context, structuredEntries, topSkills }) => {
  const normalizedQuestion = question.toLowerCase();
  const relevantSentences = rankSentences(question, context);
  const experienceSummary = summarizeExperience(structuredEntries);
  const educationSummary = summarizeEducation(structuredEntries);

  if (!context && structuredEntries.length === 0) {
    return "I couldn't find processed resume content yet. Upload a resume and run analysis first, then I can answer from the actual document.";
  }

  if (normalizedQuestion.includes('improve') || normalizedQuestion.includes('better') || normalizedQuestion.includes('review')) {
    return buildImprovementAdvice(relevantSentences, topSkills);
  }

  if (normalizedQuestion.includes('skill')) {
    if (topSkills.length) {
      return `Based on your processed resume, the strongest skills I can identify are: ${topSkills.join(', ')}.`;
    }
  }

  if (normalizedQuestion.includes('experience') || normalizedQuestion.includes('work')) {
    if (experienceSummary.length) {
      return `Here is the experience I can identify from your resume:\n- ${experienceSummary.join('\n- ')}`;
    }
  }

  if (normalizedQuestion.includes('education') || normalizedQuestion.includes('study') || normalizedQuestion.includes('degree')) {
    if (educationSummary.length) {
      return `Here is the education information I found:\n- ${educationSummary.join('\n- ')}`;
    }
  }

  if (normalizedQuestion.includes('summary') || normalizedQuestion.includes('summarize') || normalizedQuestion.includes('about me')) {
    if (relevantSentences.length) {
      return `Here is a concise summary based on your resume:\n- ${relevantSentences.slice(0, 4).join('\n- ')}`;
    }
  }

  if (relevantSentences.length) {
    return `Based on the selected resume document(s), here is the most relevant information I found:\n- ${relevantSentences.join('\n- ')}`;
  }

  if (topSkills.length) {
    return `I found processed resume data, and the clearest signals right now are your skills: ${topSkills.join(', ')}. Ask me about experience, education, or improvements and I can narrow it down.`;
  }

  return 'I found processed resume content, but I need a more specific question so I can answer it precisely.';
};

export const processUserQuery = async (userId, userMessage, options = {}) => {
  const { context = '', documentIds = [] } = options;
  const structuredEntries = await getStructuredCvData(userId, documentIds);
  const topSkills = getTopSkills(structuredEntries);

  return buildAnswer({
    question: userMessage,
    context,
    structuredEntries,
    topSkills,
  });
};
