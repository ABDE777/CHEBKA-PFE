import { Router } from 'express';
import { createProject, getProjects, getProjectById, addMember } from './project.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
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
 *         description: Array of project objects
 */
router.get('/', getProjects);

/**
 * @swagger
 * /api/v1/projects:
 *   post:
 *     summary: Create a new project (Requires Premium Subscription)
 *     tags: [Projects]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Project' }
 *     responses:
 *       201:
 *         description: Project created successfully
 */
router.post('/', authenticate, requireTier('premium'), createProject);

/**
 * @swagger
 * /api/v1/projects/{id}:
 *   get:
 *     summary: Get details of a specific project
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Project details
 */
router.get('/:id', getProjectById);

/**
 * @swagger
 * /api/v1/projects/{projectId}/members:
 *   post:
 *     summary: Add a member to a project
 *     tags: [Projects]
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
 *               userId: { type: 'string' }
 *     responses:
 *       201:
 *         description: Member added successfully
 */
router.post('/:projectId/members', authenticate, addMember);

export default router;
