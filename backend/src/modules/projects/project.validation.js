/**
 * Project Validation Schemas using Zod
 */

import { z } from 'zod';

// Project creation schema
export const createProjectSchema = z.object({
    title: z
        .string()
        .min(5, 'Title must be at least 5 characters')
        .max(255, 'Title must be less than 255 characters')
        .trim(),
    description: z
        .string()
        .min(20, 'Description must be at least 20 characters')
        .max(5000, 'Description must be less than 5000 characters')
        .optional(),
    status: z
        .enum(['draft', 'active', 'recruiting', 'completed', 'on-hold'])
        .default('draft'),
    visibility: z
        .enum(['public', 'private', 'invite-only'])
        .default('public'),
    start_date: z
        .string()
        .datetime()
        .optional(),
    end_date: z
        .string()
        .datetime()
        .optional(),
    deadline: z
        .string()
        .datetime()
        .optional(),
    category_id: z
        .string()
        .uuid()
        .optional(),
    github_url: z
        .string()
        .url('Invalid GitHub URL')
        .optional()
        .or(z.literal('')),
    location: z
        .string()
        .max(255)
        .optional(),
    budget_total: z
        .number()
        .min(0, 'Budget cannot be negative')
        .default(0),
    currency: z
        .string()
        .length(3, 'Currency must be a 3-letter code (e.g., USD)')
        .default('USD'),
    tags: z
        .array(z.string().max(50))
        .max(10, 'Maximum 10 tags allowed')
        .default([]),
    interview_enabled: z
        .boolean()
        .default(false),
}).refine(
    (data) => {
        if (data.start_date && data.end_date) {
            return new Date(data.end_date) > new Date(data.start_date);
        }
        return true;
    },
    {
        message: 'End date must be after start date',
        path: ['end_date'],
    }
);

// Project update schema (partial)
export const updateProjectSchema = createProjectSchema.partial();

// Project member schema
export const addProjectMemberSchema = z.object({
    user_id: z.string().uuid('Invalid user ID'),
    role_id: z.string().uuid().optional(),
    permission_level: z
        .enum(['owner', 'admin', 'member', 'viewer'])
        .default('member'),
    availability_schedule: z.record(z.any()).optional(),
});

// Project task schema
export const createTaskSchema = z.object({
    title: z
        .string()
        .min(3, 'Title must be at least 3 characters')
        .max(255)
        .trim(),
    description: z
        .string()
        .max(5000)
        .optional(),
    status: z
        .enum(['todo', 'in-progress', 'review', 'completed', 'blocked'])
        .default('todo'),
    priority: z
        .number()
        .int()
        .min(1)
        .max(5)
        .default(1),
    assigned_to: z
        .string()
        .uuid()
        .optional(),
    due_date: z
        .string()
        .datetime()
        .optional(),
    estimated_hours: z
        .number()
        .min(0)
        .optional(),
    parent_task_id: z
        .string()
        .uuid()
        .optional(),
    tags: z
        .array(z.string())
        .max(10)
        .default([]),
});

export const updateTaskSchema = createTaskSchema.partial();

// Project skill schema
export const addProjectSkillSchema = z.object({
    skill_id: z.string().uuid('Invalid skill ID'),
    is_required: z.boolean().default(true),
    priority: z
        .number()
        .int()
        .min(1)
        .max(5)
        .default(1),
});

// Project join request schema
export const joinProjectRequestSchema = z.object({
    message: z
        .string()
        .min(20, 'Message must be at least 20 characters')
        .max(1000),
    availability: z
        .string()
        .max(500)
        .optional(),
    relevant_experience: z
        .string()
        .max(2000)
        .optional(),
});

// Project file upload schema
export const uploadProjectFileSchema = z.object({
    file_name: z.string().max(255),
    description: z.string().max(1000).optional(),
    folder_path: z.string().max(500).optional(),
    tags: z.array(z.string()).max(10).default([]),
    is_public: z.boolean().default(true),
});

// Project discussion schema
export const createDiscussionSchema = z.object({
    title: z
        .string()
        .min(5, 'Title must be at least 5 characters')
        .max(255)
        .trim(),
    content: z
        .string()
        .min(10, 'Content must be at least 10 characters')
        .max(10000),
    category: z
        .string()
        .max(100)
        .optional(),
});

export const replyToDiscussionSchema = z.object({
    content: z
        .string()
        .min(1, 'Reply cannot be empty')
        .max(5000),
    parent_reply_id: z
        .string()
        .uuid()
        .optional(),
});

// Project budget schema
export const createBudgetSchema = z.object({
    category: z
        .string()
        .max(100)
        .trim(),
    allocated_amount: z
        .number()
        .min(0, 'Amount cannot be negative'),
    currency: z
        .string()
        .length(3)
        .default('USD'),
    description: z
        .string()
        .max(1000)
        .optional(),
});

export const createBudgetTransactionSchema = z.object({
    amount: z
        .number()
        .min(0, 'Amount cannot be negative'),
    type: z
        .enum(['income', 'expense']),
    description: z
        .string()
        .min(5)
        .max(500),
    receipt_url: z
        .string()
        .url()
        .optional()
        .or(z.literal('')),
});

// Project interview schema
export const scheduleInterviewSchema = z.object({
    applicant_id: z.string().uuid('Invalid applicant ID'),
    scheduled_at: z
        .string()
        .datetime('Invalid date format'),
    duration_minutes: z
        .number()
        .int()
        .min(15)
        .max(240)
        .default(60),
    interview_type: z
        .enum(['video', 'phone', 'in-person'])
        .default('video'),
    meeting_url: z
        .string()
        .url()
        .optional()
        .or(z.literal('')),
    notes: z
        .string()
        .max(2000)
        .optional(),
});

export const updateInterviewSchema = scheduleInterviewSchema.partial().extend({
    rating: z
        .number()
        .int()
        .min(1)
        .max(5)
        .optional(),
    decision: z
        .enum(['accepted', 'rejected', 'pending'])
        .optional(),
    notes: z
        .string()
        .max(2000)
        .optional(),
});

// Query parameters validation
export const projectQuerySchema = z.object({
    page: z
        .string()
        .regex(/^\d+$/, 'Page must be a number')
        .transform(Number)
        .default('1'),
    limit: z
        .string()
        .regex(/^\d+$/, 'Limit must be a number')
        .transform(Number)
        .default('20'),
    status: z
        .enum(['draft', 'active', 'recruiting', 'completed', 'on-hold'])
        .optional(),
    visibility: z
        .enum(['public', 'private', 'invite-only'])
        .optional(),
    category_id: z
        .string()
        .uuid()
        .optional(),
    search: z
        .string()
        .max(255)
        .optional(),
    sort: z
        .enum(['created_at', 'title', 'deadline', 'budget'])
        .default('created_at'),
    order: z
        .enum(['asc', 'desc'])
        .default('desc'),
});
