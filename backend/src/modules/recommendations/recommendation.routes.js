import { Router } from 'express';
import { getJobRecommendationsForMe, getCandidateRecommendationsForJob } from './recommendation.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

router.get('/jobs', authMiddleware, getJobRecommendationsForMe);
router.get('/jobs/:jobId/candidates', authMiddleware, getCandidateRecommendationsForJob);

export default router;
