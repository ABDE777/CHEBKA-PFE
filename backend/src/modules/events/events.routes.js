import { Router } from 'express';
import { createEvent, getEvents, getEvent, register, getMyRegistrations, updateRegistrationStatus } from './event.controller.js';
import { submitEventRequest, getMyEventRequests, getAllEventRequests, reviewEventRequest } from './eventRequest.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import requirePremiumOrRole from '../../middlewares/requirePremiumOrRole.js';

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
router.post('/', authenticate, requirePremiumOrRole('company_rep', 'admin'), createEvent);

/**
 * @swagger
 * /api/v1/events/{id}:
 *   get:
 *     summary: Get details of a specific event
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Event details
 */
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
router.post('/:id/register', authenticate, register);

/**
 * @swagger
 * /api/v1/events/registrations/me:
 *   get:
 *     summary: Get all events the user is registered for
 *     tags: [Events]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Array of event registrations
 */
router.get('/registrations/me', authenticate, getMyRegistrations);

/**
 * @swagger
 * /api/v1/events/registrations/{id}/status:
 *   patch:
 *     summary: Update registration status (approve/reject)
 *     tags: [Events]
 *     security:
 *       - BearerAuth: []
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
 *               status: { type: 'string', enum: ['confirmed', 'rejected'] }
 *     responses:
 *       200:
 *         description: Registration status updated successfully
 */
router.patch('/registrations/:id/status', authenticate, updateRegistrationStatus);

/**
 * @swagger
 * /api/v1/events/requests:
 *   post:
 *     summary: Submit a request to create an event (for regular users)
 *     tags: [Events]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Event creation request submitted
 *   get:
 *     summary: Get all event creation requests (admin only)
 *     tags: [Events, Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Array of event creation requests
 */
router.post('/requests', authenticate, submitEventRequest);
router.get('/requests', authenticate, getAllEventRequests);

/**
 * @swagger
 * /api/v1/events/requests/me:
 *   get:
 *     summary: Get current user's event creation requests
 *     tags: [Events]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Array of user's event creation requests
 */
router.get('/requests/me', authenticate, getMyEventRequests);

/**
 * @swagger
 * /api/v1/events/requests/{id}/review:
 *   patch:
 *     summary: Review (approve/reject) an event creation request (admin only)
 *     tags: [Events, Admin]
 *     security:
 *       - BearerAuth: []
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
 *               status: { type: 'string', enum: ['approved', 'rejected'] }
 *               reviewNotes: { type: 'string' }
 *     responses:
 *       200:
 *         description: Request reviewed successfully
 */
router.patch('/requests/:id/review', authenticate, reviewEventRequest);

export default router;
