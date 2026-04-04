import { Router } from 'express';
import { getChatrooms, getMessages, startDirectChat } from './chat.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/', authMiddleware, getChatrooms);
router.get('/:chatroomId/messages', authMiddleware, getMessages);
router.post('/direct', authMiddleware, startDirectChat);

export default router;
