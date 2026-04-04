import { Router } from 'express';
import { createJob, getJobs, getJobById, closeJob } from './job.controller.js';
import { apply, getMyApplications, getApplicantsForJob, updateStatus } from './application.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';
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
router.get('/:id', validateRequest({ params: jobIdParamsSchema }), getJobById);

// Protected actions on Jobs (Recruiters/company_rep)
router.post(
  '/',
  authMiddleware,
  requireRole('company_rep', 'recruiter'),
  validateRequest({ body: createJobBodySchema }),
  createJob
);
router.patch(
  '/:id/close',
  authMiddleware,
  requireRole('company_rep', 'recruiter'),
  validateRequest({ params: jobIdParamsSchema }),
  closeJob
);
router.get(
  '/:jobId/applicants',
  authMiddleware,
  requireRole('company_rep', 'recruiter'),
  validateRequest({ params: applicationJobIdParamsSchema }),
  getApplicantsForJob
);
router.patch(
  '/applications/:applicationId/status',
  authMiddleware,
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
  authMiddleware,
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
router.get('/applications/me', authMiddleware, getMyApplications);

export default router;
