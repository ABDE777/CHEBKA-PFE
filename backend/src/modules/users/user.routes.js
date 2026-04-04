import { Router } from 'express';
import { getMe, updateProfile, addSkill, removeSkill } from './user.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// GET /api/v1/users/me -> Get current user full data
router.get('/me', authMiddleware, getMe);

// PATCH /api/v1/users/profile -> Update bio, availability, links
router.patch('/profile', authMiddleware, updateProfile);

// POST /api/v1/users/skills -> Map a skill to user
router.post('/skills', authMiddleware, addSkill);

// DELETE /api/v1/users/skills/:skillId -> Unmap a skill
router.delete('/skills/:skillId', authMiddleware, removeSkill);

export default router;
