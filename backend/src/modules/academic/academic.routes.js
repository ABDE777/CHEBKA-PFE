import { Router } from 'express';
import { getUniversities, getFaculties, getSpecialties } from './academic.controller.js';

const router = Router();

/**
 * @swagger
 * /api/v1/academic/universities:
 *   get:
 *     summary: List all universities
 *     tags: [Academic]
 *     responses:
 *       200:
 *         description: Array of universities
 */

// Public routes for academic references
router.get('/universities', getUniversities);
router.get('/universities/:universityId/faculties', getFaculties);
router.get('/faculties/:facultyId/specialties', getSpecialties);

export default router;
