import { Router } from 'express';
import { getMe, updateProfile, addSkill, removeSkill, getProfile } from './user.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

router.use(authenticate)

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     summary: Retrieve currently authenticated user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 */
router.get('/me', getMe);

/**
 * @swagger
 * /api/v1/users/profile:
 *   get:
 *     summary: Get current authenticated user profile metadata
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile data
 */
router.get('/profile', getProfile);

/**
 * @swagger
 * /api/v1/users/profile:
 *   patch:
 *     summary: Update current user profile (bio, headline)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Profile' }
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.patch('/profile', updateProfile);

/**
 * @swagger
 * /api/v1/users/skills:
 *   post:
 *     summary: Add a technical skill to user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               skillId: { type: 'string' }
 *     responses:
 *       201:
 *         description: Skill added
 */
router.post('/skills', addSkill);

/**
 * @swagger
 * /api/v1/users/skills/{skillId}:
 *   delete:
 *     summary: Remove a technical skill from user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: skillId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Skill removed
 */
router.delete('/skills/:skillId', removeSkill);

export default router;
