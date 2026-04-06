import { Router } from 'express';
import { getStats, listVerificationRequests, verifyCompany, listUsers, updateUser, deleteUser, createUser, getAnalytics } from './admin.controller.js';
import { listReports, updateReport } from './report.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import requireRole from '../../middlewares/requireRole.js';
import prisma from '../../database/prisma.js';

const router = Router();

// Applying admin protection to all routes in this module
router.use(authenticate);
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

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: List all users with filtering and pagination
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: search
 *         in: query
 *         description: Search by name or email
 *       - name: role
 *         in: query
 *         description: Filter by role
 *       - name: status
 *         in: query
 *         description: Filter by status
 *       - name: page
 *         in: query
 *         schema: { type: integer, default: 1 }
 *       - name: limit
 *         in: query
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: List of users with pagination
 */
router.get('/users', listUsers);

/**
 * @swagger
 * /api/v1/admin/users/{id}:
 *   patch:
 *     summary: Update user (role, status, etc.)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               first_name: { type: string }
 *               last_name: { type: string }
 *               email: { type: string }
 *               role: { type: string }
 *               status: { type: string }
 *     responses:
 *       200:
 *         description: User updated
 */
router.patch('/users/:id', updateUser);

/**
 * @swagger
 * /api/v1/admin/users/{id}/role:
 *   put:
 *     summary: Update user role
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
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [student, recruiter, admin]
 *     responses:
 *       200:
 *         description: User role updated
 */
router.put('/users/:id/role', async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!role || !['student', 'recruiter', 'admin'].includes(role)) {
            return res.status(400).json({
                error: 'Invalid role',
                message: 'Role must be student, recruiter, or admin'
            });
        }

        const updatedUser = await prisma.users.update({
            where: { id },
            data: { global_role: role },
            select: {
                id: true,
                username: true,
                email: true,
                global_role: true,
            },
        });

        res.json({ success: true, data: updatedUser });
    } catch (error) {
        res.status(400).json({
            error: 'Failed to update user role',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/v1/admin/companies/{id}/verify:
 *   put:
 *     summary: Verify or unverify a company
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
 *             required:
 *               - verified
 *             properties:
 *               verified:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Company verification status updated
 */
router.put('/companies/:id/verify', async (req, res) => {
    try {
        const { id } = req.params;
        const { verified } = req.body;

        const updatedCompany = await prisma.companies.update({
            where: { id },
            data: {
                is_verified: verified,
                verified_at: verified ? new Date() : null,
            },
        });

        res.json({ success: true, data: updatedCompany });
    } catch (error) {
        res.status(400).json({
            error: 'Failed to update company verification',
            message: error.message
        });
    }
});

/**
 * @swagger
 * /api/v1/admin/users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *     responses:
 *       200:
 *         description: User deleted
 */
router.delete('/users/:id', deleteUser);

/**
 * @swagger
 * /api/v1/admin/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string }
 *               email: { type: string }
 *               role: { type: string }
 *     responses:
 *       201:
 *         description: User created
 */
router.post('/users', createUser);

/**
 * @swagger
 * /api/v1/admin/analytics:
 *   get:
 *     summary: Get comprehensive platform analytics with charts data
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics data for charts
 */
router.get('/analytics', getAnalytics);

export default router;
error: 'Failed to update user role',
    message: error.message 
    });
  }
});

/**
 * @swagger
 * /api/v1/admin/users/{id}:
 *   delete:
 *     summary: Delete a user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *     responses:
 *       200:
 *         description: User deleted
 */
router.delete('/users/:id', deleteUser);

/**
 * @swagger
 * /api/v1/admin/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string }
 *               email: { type: string }
 *               role: { type: string }
 *     responses:
 *       201:
 *         description: User created
 */
router.post('/users', createUser);

/**
 * @swagger
 * /api/v1/admin/analytics:
 *   get:
 *     summary: Get comprehensive platform analytics with charts data
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics data for charts
 */
router.get('/analytics', getAnalytics);

export default router;
 * tags: [Admin]
    * security:
 * - BearerAuth: []
    * parameters:
 * - name: id
    *         in: path
        * required: true
            * responses:
 * 200:
 * description: User deleted
    */
router.delete('/users/:id', deleteUser);

/**
 * @swagger
 * /api/v1/admin/users:
 *   post:
 *     summary: Create a new user
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: { type: string }
 *               email: { type: string }
 *               role: { type: string }
 *     responses:
 *       201:
 *         description: User created
 */
router.post('/users', createUser);

/**
 * @swagger
 * /api/v1/admin/analytics:
 *   get:
 *     summary: Get comprehensive platform analytics with charts data
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics data for charts
 */
router.get('/analytics', getAnalytics);

export default router;
