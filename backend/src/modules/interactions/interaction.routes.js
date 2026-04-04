import { Router } from 'express';
import { toggleLike, addComment } from './interaction.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Protected interactions
router.post('/projects/:projectId/like', authMiddleware, toggleLike);
router.post('/projects/:projectId/comment', authMiddleware, addComment);

export default router;
