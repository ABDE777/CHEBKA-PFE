import { Router } from 'express';
import { toggleLike, addComment } from './interaction.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Interactions
 *   description: Social interactions (likes, comments) on projects and posts
 */

/**
 * @swagger
 * /api/v1/interactions/projects/{projectId}/like:
 *   post:
 *     summary: Toggle like status on a project
 *     tags: [Interactions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Like status toggled
 */
router.post('/projects/:projectId/like', authenticate, toggleLike);

/**
 * @swagger
 * /api/v1/interactions/projects/{projectId}/comment:
 *   post:
 *     summary: Add a comment to a project
 *     tags: [Interactions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema: { type: 'string' }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content: { type: 'string' }
 *     responses:
 *       201:
 *         description: Comment added
 */
router.post('/projects/:projectId/comment', authenticate, addComment);

export default router;
