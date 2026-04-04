import { Router } from 'express';
import { createProject, getProjects, getProjectById } from './project.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
import { requireTier } from '../../middlewares/tier.middleware.js';

const router = Router();

/**
 * @swagger
 * /api/v1/projects:
 *   get:
 *     summary: List all public projects
 *     tags: [Projects]
 *     responses:
 *       200:
 *         description: Array of projects
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Created project
 */

// Publicly viewable projects
router.get('/', getProjects);
router.get('/:id', getProjectById);

// Protected project creation (Requires Premium or Enterprise tier)
router.post('/', authMiddleware, requireTier('premium'), createProject);

export default router;
