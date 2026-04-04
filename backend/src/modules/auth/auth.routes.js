import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import * as authController from './auth.controller.js';

const router = Router();

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Get current authenticated user profile
 *     description: Returns the user and profile information corresponding to the Keycloak token.
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully fetched user profile.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized.
 */
router.get('/me', authenticate, authController.getMe);

export default router;
