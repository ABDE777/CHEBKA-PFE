import { Router } from 'express';
import { getChatrooms, getMessages, startDirectChat, chatWithAI } from './chat.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Chat
 *   description: Real-time messaging and chatroom management
 */

/**
 * @swagger
 * /api/v1/chat:
 *   get:
 *     summary: Get all chatrooms for the current user
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of chatrooms
 */
router.get('/', authenticate, getChatrooms);

/**
 * @swagger
 * /api/v1/chat/{chatroomId}/messages:
 *   get:
 *     summary: Get message history for a specific chatroom
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: chatroomId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Array of message objects
 */
router.get('/:chatroomId/messages', authenticate, getMessages);

/**
 * @swagger
 * /api/v1/chat/direct:
 *   post:
 *     summary: Start a direct conversation with another user
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               participantId: { type: 'string' }
 *     responses:
 *       201:
 *         description: Chatroom created or returned
 */
router.post('/direct', authenticate, startDirectChat);

/**
 * @swagger
 * /api/v1/chat/ai:
 *   post:
 *     summary: Chat with AI assistant based on resume documents
 *     tags: [Chat]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message: { type: 'string' }
 *               documentIds: { type: 'array', items: { type: 'string' } }
 *     responses:
 *       200:
 *         description: AI response with sources
 */
router.post('/ai', authenticate, chatWithAI);

export default router;
