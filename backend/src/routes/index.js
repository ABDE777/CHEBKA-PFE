import {Router} from 'express'
import userRoutes from '../modules/users/user.routes.js';
import academicRoutes from '../modules/academic/academic.routes.js';
import projectRoutes from '../modules/projects/project.routes.js';
import interactionRoutes from '../modules/interactions/interaction.routes.js';
import feedRoutes from '../modules/feed/feed.routes.js';
import chatRoutes from '../modules/chat/chat.routes.js';
import notificationRoutes from '../modules/notifications/notification.routes.js';
import jobRoutes from '../modules/jobs/job.routes.js';
import recommendationRoutes from '../modules/recommendations/recommendation.routes.js';
import eventsRoutes from '../modules/events/events.routes.js';
import documentsRoutes from '../modules/documents/documents.routes.js';
import adminRoutes from '../modules/admin/admin.routes.js';
import authRoutes from '../modules/auth/auth.routes.js';
import reportRoutes from '../modules/admin/report.routes.js';
import searchRoutes from '../modules/search/search.routes.js';
import companyRoutes from '../modules/companies/company.routes.js';

const router = Router()

router.use('/v1/users', userRoutes);
router.use('/v1/auth', authRoutes);
router.use('/v1/academic', academicRoutes);
router.use('/v1/projects', projectRoutes);
router.use('/v1/interactions', interactionRoutes);
router.use('/v1/feed', feedRoutes);
router.use('/v1/chat', chatRoutes);
router.use('/v1/notifications', notificationRoutes);
router.use('/v1/jobs', jobRoutes);
router.use('/v1/recommendations', recommendationRoutes);
router.use('/v1/events', eventsRoutes);
router.use('/v1/documents', documentsRoutes);
router.use('/v1/search', searchRoutes);
router.use('/v1/companies', companyRoutes);
router.use('/v1/admin', adminRoutes);
router.use('/v1/reports', reportRoutes);

export default router;
