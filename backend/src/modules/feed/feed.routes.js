import { Router } from 'express';
import * as projectService from '../projects/project.service.js';

const router = Router();

// GET /api/v1/feed -> Returns the latest public projects and activities
router.get('/', async (req, res) => {
  try {
    const projects = await projectService.getAllProjects({ limit: 10 });
    res.json({
      projects,
      // For future expansion: announcements, user signups, etc.
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching global feed' });
  }
});

export default router;
