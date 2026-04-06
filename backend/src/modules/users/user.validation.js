/**
 * User Validation Schemas using Zod
 */

import { z } from 'zod';

// Profile update schema
export const updateProfileSchema = z.object({
    first_name: z
        .string()
        .min(2, 'First name must be at least 2 characters')
        .max(100)
        .trim()
        .optional(),
    last_name: z
        .string()
        .min(2, 'Last name must be at least 2 characters')
        .max(100)
        .trim()
        .optional(),
    headline: z
        .string()
        .max(255)
        .trim()
        .optional(),
    bio: z
        .string()
        .max(2000, 'Bio must be less than 2000 characters')
        .optional(),
    city: z
        .string()
        .max(120)
        .optional(),
    country: z
        .string()
        .max(120)
        .optional(),
    availability_status: z
        .enum(['available', 'busy', 'unavailable', 'looking'])
        .optional(),
    github_url: z
        .string()
        .url('Invalid GitHub URL')
        .optional()
        .or(z.literal('')),
    linkedin_url: z
        .string()
        .url('Invalid LinkedIn URL')
        .optional()
        .or(z.literal('')),
    portfolio_url: z
        .string()
        .url('Invalid portfolio URL')
        .optional()
        .or(z.literal('')),
});

// Add experience schema
export const addExperienceSchema = z.object({
    company_name: z
        .string()
        .min(2, 'Company name must be at least 2 characters')
        .max(255)
        .trim(),
    job_title: z
        .string()
        .min(2, 'Job title must be at least 2 characters')
        .max(255)
        .trim(),
    employment_type: z
        .enum(['full-time', 'part-time', 'contract', 'freelance', 'internship'])
        .optional(),
    location: z
        .string()
        .max(255)
        .optional(),
    start_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),
    end_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format')
        .optional(),
    is_current: z
        .boolean()
        .default(false),
    description: z
        .string()
        .max(5000)
        .optional(),
}).refine(
    (data) => {
        if (data.end_date && !data.is_current) {
            return new Date(data.end_date) >= new Date(data.start_date);
        }
        return true;
    },
    {
        message: 'End date must be after start date',
        path: ['end_date'],
    }
);

export const updateExperienceSchema = addExperienceSchema.partial();

// Add education schema
export const addEducationSchema = z.object({
    institution_name: z
        .string()
        .min(2, 'Institution name must be at least 2 characters')
        .max(255)
        .trim(),
    degree: z
        .string()
        .max(255)
        .optional(),
    field_of_study: z
        .string()
        .max(255)
        .optional(),
    start_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format'),
    end_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format')
        .optional(),
    grade: z
        .string()
        .max(50)
        .optional(),
    description: z
        .string()
        .max(2000)
        .optional(),
});

export const updateEducationSchema = addEducationSchema.partial();

// Add skill schema
export const addSkillSchema = z.object({
    skill_id: z.string().uuid('Invalid skill ID'),
    proficiency_level: z
        .enum(['beginner', 'intermediate', 'advanced', 'expert'])
        .default('beginner'),
    years_of_experience: z
        .number()
        .min(0)
        .max(50)
        .optional(),
});

export const removeSkillSchema = z.object({
    skill_id: z.string().uuid('Invalid skill ID'),
});

// Add soft skill schema
export const addSoftSkillSchema = z.object({
    soft_skill_id: z.string().uuid('Invalid soft skill ID'),
    level: z
        .enum(['beginner', 'intermediate', 'advanced', 'expert'])
        .optional(),
});

// Add certificate schema
export const addCertificateSchema = z.object({
    title: z
        .string()
        .min(2, 'Title must be at least 2 characters')
        .max(255)
        .trim(),
    issuing_organization: z
        .string()
        .max(255)
        .optional(),
    issue_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Issue date must be in YYYY-MM-DD format')
        .optional(),
    expiration_date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expiration date must be in YYYY-MM-DD format')
        .optional(),
    credential_id: z
        .string()
        .max(255)
        .optional(),
    credential_url: z
        .string()
        .url('Invalid credential URL')
        .optional()
        .or(z.literal('')),
});

export const updateCertificateSchema = addCertificateSchema.partial();

// Add language schema
export const addLanguageSchema = z.object({
    language_id: z.string().uuid('Invalid language ID'),
    proficiency_level: z
        .enum(['basic', 'conversational', 'fluent', 'native']),
});

// Add external project schema
export const addExternalProjectSchema = z.object({
    title: z
        .string()
        .min(2, 'Title must be at least 2 characters')
        .max(255)
        .trim(),
    description: z
        .string()
        .max(2000)
        .optional(),
    url: z
        .string()
        .url('Invalid project URL')
        .optional()
        .or(z.literal('')),
    started_at: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format')
        .optional(),
    ended_at: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format')
        .optional(),
});

export const updateExternalProjectSchema = addExternalProjectSchema.partial();

// User settings schema
export const updateSettingsSchema = z.object({
    email_notifications: z
        .boolean()
        .optional(),
    push_notifications: z
        .boolean()
        .optional(),
    profile_visibility: z
        .enum(['public', 'private', 'connections-only'])
        .optional(),
    show_email: z
        .boolean()
        .optional(),
});

// User availability schema
export const updateAvailabilitySchema = z.object({
    schedule: z
        .array(
            z.object({
                day_of_week: z.number().int().min(0).max(6),
                start_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/),
                end_time: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/),
                is_available: z.boolean().default(true),
                timezone: z.string().max(50).default('UTC'),
            })
        )
        .min(1)
        .max(7),
});

// Query parameters validation
export const userQuerySchema = z.object({
    page: z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .default('1'),
    limit: z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .default('20'),
    search: z
        .string()
        .max(255)
        .optional(),
    role: z
        .enum(['student', 'teacher', 'company_rep', 'admin', 'user'])
        .optional(),
    sort: z
        .enum(['created_at', 'last_name', 'first_name'])
        .default('created_at'),
    order: z
        .enum(['asc', 'desc'])
        .default('desc'),
});
