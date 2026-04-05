import { z } from 'zod';

const uuidSchema = z.string().uuid('Must be a valid UUID');
const trimmedOptionalString = (maxLength) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .transform((value) => (value === '' ? undefined : value));

const requiredTrimmedString = (fieldName, maxLength) =>
  z.string().trim().min(1, `${fieldName} is required`).max(maxLength);

const jobSkillSchema = z.object({
  id: uuidSchema,
  is_required: z.boolean().optional(),
  priority: z.coerce.number().int().min(1).max(10).optional(),
});

const jobSoftSkillSchema = z.object({
  id: uuidSchema,
  priority: z.coerce.number().int().min(1).max(10).optional(),
});

export const createJobBodySchema = z
  .object({
    companyId: uuidSchema.optional(),
    title: requiredTrimmedString('title', 255),
    description: requiredTrimmedString('description', 10000),
    employment_type: trimmedOptionalString(50),
    work_mode: trimmedOptionalString(50),
    location: trimmedOptionalString(255),
    salary_min: z.coerce.number().nonnegative().optional(),
    salary_max: z.coerce.number().nonnegative().optional(),
    experience_level: trimmedOptionalString(50),
    is_external: z.boolean().optional().default(false),
    external_company_name: trimmedOptionalString(255),
    application_url: z.string().trim().url().max(500).optional(),
    expires_at: z.string().datetime({ offset: true }).optional(),
    skills: z.array(jobSkillSchema).max(50).optional(),
    soft_skills: z.array(jobSoftSkillSchema).max(50).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.salary_min !== undefined && data.salary_max !== undefined && data.salary_max < data.salary_min) {
      ctx.addIssue({
        code: 'custom',
        path: ['salary_max'],
        message: 'salary_max must be greater than or equal to salary_min',
      });
    }

    if (data.is_external) {
      if (!data.application_url) {
        ctx.addIssue({
          code: 'custom',
          path: ['application_url'],
          message: 'application_url is required for external job offers',
        });
      }

      if (!data.external_company_name) {
        ctx.addIssue({
          code: 'custom',
          path: ['external_company_name'],
          message: 'external_company_name is required for external job offers',
        });
      }
    }
  });

export const listJobsQuerySchema = z.object({
  skip: z.coerce.number().int().min(0).optional().default(0),
  take: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: trimmedOptionalString(255),
  status: z.enum(['draft', 'published', 'closed', 'archived']).optional(),
  employment_type: trimmedOptionalString(50),
  experience_level: trimmedOptionalString(50),
  company_id: uuidSchema.optional(),
});

export const jobIdParamsSchema = z.object({
  id: uuidSchema,
});

export const applicationJobIdParamsSchema = z.object({
  jobId: uuidSchema,
});

export const applicationIdParamsSchema = z.object({
  applicationId: uuidSchema,
});

export const applyForJobBodySchema = z
  .object({
    cover_letter: z.string().trim().max(10000).optional(),
    coverLetter: z.string().trim().max(10000).optional(),
    resume_document_id: uuidSchema.optional(),
    resumeDocumentId: uuidSchema.optional(),
  })
  .transform((data) => ({
    cover_letter: data.cover_letter ?? data.coverLetter,
    resume_document_id: data.resume_document_id ?? data.resumeDocumentId,
  }));

export const updateApplicationStatusBodySchema = z.object({
  status: z.enum([
    'pending',
    'reviewing',
    'shortlisted',
    'interview',
    'accepted',
    'rejected',
    'withdrawn',
    'hired',
  ]),
});
