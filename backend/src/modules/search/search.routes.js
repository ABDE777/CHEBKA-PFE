import { Router } from 'express';
import { searchGlobal, searchTalent } from './search.controller.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Semantic search capabilities for users, jobs, and projects
 */

/**
 * @swagger
 * /api/v1/search:
 *   get:
 *     summary: Global semantic search across the platform
 *     description: Search for users, jobs, or projects using natural language (powered by AI embeddings)
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         required: true
 *         description: Natural language query (e.g. "experts en développement web avec React")
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 5
 *         description: Results limit per category
 *     responses:
 *       200:
 *         description: Search results grouped by category
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/User' }
 *                 jobs:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Job' }
 *                 projects:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Project' }
 */
router.get('/', searchGlobal);

/**
 * @swagger
 * /api/v1/search/talent:
 *   get:
 *     summary: Specialized semantic search for finding talent
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         required: true
 *         description: Job description or skill set query
 *     responses:
 *       200:
 *         description: List of matching user profiles
 */
router.get('/talent', searchTalent);

export default router;
