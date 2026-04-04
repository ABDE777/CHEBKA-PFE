import { Router } from 'express';
import * as projectService from '../projects/project.service.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Feed
 *   description: Global timeline and project feed
 */

/**
 * @swagger
 * /api/v1/feed:
 *   get:
 *     summary: Retrieves the latest public projects and activities
 *     tags: [Feed]
 *     responses:
 *       200:
 *         description: Feed retrieved successfully
 */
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
