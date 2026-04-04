import { Router } from 'express';
import { createJob, getJobs, getJobById, closeJob } from './job.controller.js';
import { apply, getMyApplications, getApplicantsForJob, updateStatus } from './application.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// --- Jobs Routes ---
// Publicly viewable jobs
router.get('/', getJobs);
router.get('/:id', getJobById);

// Protected actions on Jobs (Recruiters/Admins)
router.post('/', authMiddleware, createJob);
router.patch('/:id/close', authMiddleware, closeJob);

// --- Application Routes ---
router.post('/:jobId/apply', authMiddleware, apply);
router.get('/applications/me', authMiddleware, getMyApplications);
router.get('/:jobId/applicants', authMiddleware, getApplicantsForJob);
router.patch('/applications/:applicationId/status', authMiddleware, updateStatus);

export default router;
