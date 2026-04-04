import { Router } from 'express';
import { getNotifications, markRead, markAllRead } from './notification.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/', authMiddleware, getNotifications);
router.patch('/:id/read', authMiddleware, markRead);
router.patch('/read-all', authMiddleware, markAllRead);

export default router;
