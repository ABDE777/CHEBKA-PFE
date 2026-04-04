import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mainRoute from './routes/index.js';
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
app.use('/api', mainRoute)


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
