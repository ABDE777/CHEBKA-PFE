import { Router } from 'express';
import { getMe, updateProfile, addSkill, removeSkill } from './user.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.use(authMiddleware)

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
 */
// GET /api/v1/users/me -> Get current user full data
router.get('/me', getMe);

// PATCH /api/v1/users/profile -> Update bio, availability, links
router.patch('/profile', updateProfile);

// POST /api/v1/users/skills -> Map a skill to user
router.post('/skills', addSkill);

// DELETE /api/v1/users/skills/:skillId -> Unmap a skill
router.delete('/skills/:skillId', removeSkill);

export default router;
