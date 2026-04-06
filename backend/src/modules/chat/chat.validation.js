/**
 * Chat Validation Schemas using Zod
 */

import { z } from 'zod';

// Chatroom creation schema
export const createChatroomSchema = z.object({
    title: z
        .string()
        .min(3, 'Title must be at least 3 characters')
        .max(255, 'Title must be less than 255 characters')
        .trim(),
    room_type: z
        .enum(['project', 'group', 'direct'])
        .default('group'),
    project_id: z
        .string()
        .uuid()
        .optional(),
    member_ids: z
        .array(z.string().uuid())
        .min(1, 'At least one member required')
        .max(100, 'Maximum 100 members'),
});

// Send message schema
export const sendMessageSchema = z.object({
    content: z
        .string()
        .min(1, 'Message cannot be empty')
        .max(5000, 'Message too long (max 5000 characters)')
        .trim(),
    message_type: z
        .enum(['text', 'image', 'file', 'system'])
        .default('text'),
    reply_to_id: z
        .string()
        .regex(/^\d+$/)
        .transform(BigInt)
        .optional(),
    attachments: z
        .array(
            z.object({
                url: z.string().url(),
                filename: z.string().max(255),
                mime_type: z.string().max(100),
                size: z.number().int().positive(),
            })
        )
        .max(10, 'Maximum 10 attachments per message')
        .optional(),
});

// Update message schema
export const updateMessageSchema = z.object({
    content: z
        .string()
        .min(1, 'Message cannot be empty')
        .max(5000)
        .trim(),
});

// Add member schema
export const addMemberSchema = z.object({
    user_id: z.string().uuid('Invalid user ID'),
});

// Remove member schema
export const removeMemberSchema = z.object({
    user_id: z.string().uuid('Invalid user ID'),
});

// Update chatroom schema
export const updateChatroomSchema = z.object({
    title: z
        .string()
        .min(3)
        .max(255)
        .trim()
        .optional(),
    description: z
        .string()
        .max(1000)
        .optional(),
});

// Get messages query schema
export const getMessagesQuerySchema = z.object({
    limit: z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .default('50'),
    cursor: z
        .string()
        .regex(/^\d+$/)
        .optional(),
    before: z
        .string()
        .regex(/^true|false$/)
        .transform(val => val === 'true')
        .optional(),
});

// Search messages schema
export const searchMessagesSchema = z.object({
    query: z
        .string()
        .min(1, 'Search query required')
        .max(255)
        .trim(),
    limit: z
        .string()
        .regex(/^\d+$/)
        .transform(Number)
        .default('20'),
});

// Typing indicator schema
export const typingIndicatorSchema = z.object({
    chatroom_id: z.string().uuid(),
    is_typing: z.boolean(),
});

// Mark as read schema
export const markAsReadSchema = z.object({
    message_id: z
        .string()
        .regex(/^\d+$/)
        .optional(),
});
