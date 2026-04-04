import { Router } from 'express';
import { createJob, getJobs, getJobById, closeJob } from './job.controller.js';
import { apply, getMyApplications, getApplicantsForJob, updateStatus } from './application.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import requireRole from '../../middlewares/requireRole.js';
import validateRequest from '../../middlewares/validateRequest.js';
import {
  applicationIdParamsSchema,
  applicationJobIdParamsSchema,
  applyForJobBodySchema,
  createJobBodySchema,
  jobIdParamsSchema,
  listJobsQuerySchema,
  updateApplicationStatusBodySchema,
} from './job.validation.js';

const router = Router();

/**
 * @swagger
 * /api/v1/jobs:
 *   get:
 *     summary: List all public job offers
 *     tags: [Jobs]
 *     responses:
 *       200:
 *         description: Output the list of jobs
 *   post:
 *     summary: Create a new job offer
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Job created
 */
// --- Jobs Routes ---
// Publicly viewable jobs
router.get('/', validateRequest({ query: listJobsQuerySchema }), getJobs);
/**
 * @swagger
 * /api/v1/jobs/{id}:
 *   get:
 *     summary: Get details of a specific job offer
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Job details
 */
router.get('/:id', validateRequest({ params: jobIdParamsSchema }), getJobById);

// Protected actions on Jobs (Recruiters/company_rep)
router.post(
  '/',
  authenticate,
  requireRole('company_rep', 'recruiter'),
  validateRequest({ body: createJobBodySchema }),
  createJob
);
/**
 * @swagger
 * /api/v1/jobs/{id}/close:
 *   patch:
 *     summary: Close an active job offer
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Job closed successfully
 */
router.patch(
  '/:id/close',
  authenticate,
  requireRole('company_rep', 'recruiter'),
  validateRequest({ params: jobIdParamsSchema }),
  closeJob
);
/**
 * @swagger
 * /api/v1/jobs/{jobId}/applicants:
 *   get:
 *     summary: Get all applicants for a specific job offer (Recruiter only)
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Array of applicants
 */
router.get(
  '/:jobId/applicants',
  authenticate,
  requireRole('company_rep', 'recruiter'),
  validateRequest({ params: applicationJobIdParamsSchema }),
  getApplicantsForJob
);
/**
 * @swagger
 * /api/v1/jobs/applications/{applicationId}/status:
 *   patch:
 *     summary: Update the status of a specific job application (Recruiter only)
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema: { type: 'string' }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: 'string', enum: [reviewing, accepted, rejected] }
 *     responses:
 *       200:
 *         description: Application status updated
 */
router.patch(
  '/applications/:applicationId/status',
  authenticate,
  requireRole('company_rep', 'recruiter'),
  validateRequest({
    params: applicationIdParamsSchema,
    body: updateApplicationStatusBodySchema,
  }),
  updateStatus
);

/**
 * @swagger
 * /api/v1/jobs/{jobId}/apply:
 *   post:
 *     summary: Apply for a job offer
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       201:
 *         description: Application submitted
 */
router.post(
  '/:jobId/apply',
  authenticate,
  validateRequest({
    params: applicationJobIdParamsSchema,
    body: applyForJobBodySchema,
  }),
  apply
);

/**
 * @swagger
 * /api/v1/jobs/applications/me:
 *   get:
 *     summary: Get my job applications
 *     tags: [Jobs]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of applications
 */
router.get('/applications/me', authenticate, getMyApplications);

export default router;
