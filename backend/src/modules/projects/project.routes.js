import { Router } from 'express';
import { createProject, getProjects, getProjectById } from './project.controller.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

// Publicly viewable projects
router.get('/', getProjects);
router.get('/:id', getProjectById);

// Protected project creation
router.post('/', authMiddleware, createProject);

export default router;
