import { Router } from 'express';
import { createEvent, getEvents, getEvent, register, getMyRegistrations } from './event.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * /api/v1/events:
 *   get:
 *     summary: List public events (Hackathons, Seminars)
 *     tags: [Events]
 *     responses:
 *       200:
 *         description: Array of events
 *   post:
 *     summary: Create an event
 *     tags: [Events]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Created event
 */
router.get('/', getEvents);
router.post('/', authMiddleware, createEvent);

router.get('/:id', getEvent);

/**
 * @swagger
 * /api/v1/events/{id}/register:
 *   post:
 *     summary: Register to join an event
 *     tags: [Events]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Successfully registered
 */
router.post('/:id/register', authMiddleware, register);

router.get('/registrations/me', authMiddleware, getMyRegistrations);

export default router;
