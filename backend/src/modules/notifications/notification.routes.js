import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import {
    getUserNotifications,
    readNotification,
    readAllNotifications
} from './notification.service.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: User notification management
 */

/**
 * @swagger
 * /api/v1/notifications:
 *   get:
 *     summary: Get user notifications
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: unreadOnly
 *         schema:
 *           type: boolean
 *           default: false
 *     responses:
 *       200:
 *         description: Paginated notifications
 */
router.get('/', authenticate, async (req, res) => {
    try {
        const { page = 1, limit = 20, unreadOnly = false, type } = req.query;

        const result = await getUserNotifications(req.user.id, {
            page: parseInt(page),
            limit: parseInt(limit),
            unreadOnly: unreadOnly === 'true',
            type
        });

        res.json(result);
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({
            error: 'Failed to get notifications',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/v1/notifications/{id}/read:
 *   put:
 *     summary: Mark notification as read
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification marked as read
 */
router.put('/:id/read', authenticate, async (req, res) => {
    try {
        const notification = await readNotification(req.params.id, req.user.id);
        res.json({ success: true, data: notification });
    } catch (error) {
        res.status(400).json({
            error: 'Failed to mark notification as read',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/v1/notifications/read-all:
 *   put:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
 */
router.put('/read-all', authenticate, async (req, res) => {
    try {
        const result = await readAllNotifications(req.user.id);
        res.json({ success: true, count: result.count });
    } catch (error) {
        res.status(400).json({
            error: 'Failed to mark all notifications as read',
            message: error.message
        });
    }
});

export default router;
