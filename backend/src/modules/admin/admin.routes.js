import { Router } from 'express';
import { getStats, listVerificationRequests, verifyCompany } from './admin.controller.js';
import { listReports, updateReport } from './report.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
import requireRole from '../../middlewares/requireRole.js';

const router = Router();

// Applying admin protection to all routes in this module
router.use(authMiddleware);
router.use(requireRole('admin'));

/**
 * @swagger
 * /api/v1/admin/stats:
 *   get:
 *     summary: Retrieve global statistics for the platform dashboard
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics JSON
 */
router.get('/stats', getStats);

/**
 * @swagger
 * /api/v1/admin/verifications:
 *   get:
 *     summary: List pending company verification requests
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending requests
 */
router.get('/verifications', listVerificationRequests);

/**
 * @swagger
 * /api/v1/admin/verifications/{id}:
 *   patch:
 *     summary: Approve or Reject a company verification request
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [approved, rejected]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Request processed
 */
router.patch('/verifications/:id', verifyCompany);

/**
 * @swagger
 * /api/v1/admin/reports:
 *   get:
 *     summary: List all user-generated content reports
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of reports
 */
router.get('/reports', listReports);

/**
 * @swagger
 * /api/v1/admin/reports/{id}:
 *   patch:
 *     summary: Update the status of a report (moderation action)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [resolved, dismissed]
 *     responses:
 *       200:
 *         description: Report status updated
 */
router.patch('/reports/:id', updateReport);

export default router;
