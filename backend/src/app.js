import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import userRoutes from './modules/users/user.routes.js';
import academicRoutes from './modules/academic/academic.routes.js';
import projectRoutes from './modules/projects/project.routes.js';
import interactionRoutes from './modules/interactions/interaction.routes.js';
import feedRoutes from './modules/feed/feed.routes.js';

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/academic', academicRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/interactions', interactionRoutes);
app.use('/api/v1/feed', feedRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Chebka-PFE API' });
});

export default app;
