import { Router } from 'express';
import { createProject, getProjects, getProjectById, addMember, getProjectDetail, joinProject } from './project.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import requirePremiumOrRole from '../../middlewares/requirePremiumOrRole.js';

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
 *     summary: Create a new project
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
router.post('/', authenticate, requirePremiumOrRole('company_rep', 'admin'), createProject);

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

/**
 * @swagger
 * /api/v1/projects/{id}/detail:
 *   get:
 *     summary: Get detailed project information with members, skills, progress
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Detailed project information
 */
router.get('/:id/detail', authenticate, getProjectDetail);

/**
 * @swagger
 * /api/v1/projects/{id}/join:
 *   post:
 *     summary: Request to join a project
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message: { type: 'string' }
 *     responses:
 *       201:
 *         description: Join request sent successfully
 */
router.post('/:id/join', authenticate, joinProject);

export default router;
