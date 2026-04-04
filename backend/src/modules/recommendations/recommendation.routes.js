import { Router } from 'express';
import { getJobRecommendationsForMe, getCandidateRecommendationsForJob } from './recommendation.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Recommendations
 *   description: AI-powered job and candidate matching (Elastic Search + pgvector)
 */

/**
 * @swagger
 * /api/v1/recommendations/jobs:
 *   get:
 *     summary: Get personalised job recommendations for the current user
 *     description: Matches the user's CV and profile against all published jobs using semantic vector similarity.
 *     tags: [Recommendations]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of matching jobs with similarity scores
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items: { $ref: '#/components/schemas/Job' }
 */
router.get('/jobs', authMiddleware, getJobRecommendationsForMe);

/**
 * @swagger
 * /api/v1/recommendations/jobs/{jobId}/candidates:
 *   get:
 *     summary: Get matching candidates for a specific job offer
 *     tags: [Recommendations]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of the best matching user profiles
 */
router.get('/jobs/:jobId/candidates', authMiddleware, getCandidateRecommendationsForJob);

export default router;
