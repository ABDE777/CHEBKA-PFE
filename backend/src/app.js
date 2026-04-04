import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import userRoutes from './modules/users/user.routes.js';
import academicRoutes from './modules/academic/academic.routes.js';
import projectRoutes from './modules/projects/project.routes.js';
import interactionRoutes from './modules/interactions/interaction.routes.js';
import feedRoutes from './modules/feed/feed.routes.js';
import chatRoutes from './modules/chat/chat.routes.js';
import notificationRoutes from './modules/notifications/notification.routes.js';
import jobRoutes from './modules/jobs/job.routes.js';
import recommendationRoutes from './modules/recommendations/recommendation.routes.js';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';

const app = express();

// Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:4200',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/academic', academicRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/interactions', interactionRoutes);
app.use('/api/v1/feed', feedRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Chebka-PFE API',
    version: '1.0.0',
    endpoints: [
      '/api/v1/users',
      '/api/v1/academic',
      '/api/v1/projects',
      '/api/v1/interactions',
      '/api/v1/feed',
      '/api/v1/chat',
      '/api/v1/notifications',
      '/api/v1/jobs',
      '/api/v1/recommendations',
    ],
  });
});

export default app;
