import { Router } from 'express';
import { reportContent } from './report.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';

const router = Router();

/**
 * @swagger
 * /api/v1/reports:
 *   post:
 *     summary: Submit a report for inappropriate content
 *     tags: [Reports]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               target_type:
 *                 type: string
 *                 enum: [project, comment, user]
 *               target_id:
 *                 type: string
 *                 format: uuid
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: Report submitted
 */
router.post('/', authenticate, reportContent);

export default router;
