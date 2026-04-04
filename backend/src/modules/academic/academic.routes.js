import { Router } from 'express';
import { getUniversities, getFaculties, getSpecialties } from './academic.controller.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Academic
 *   description: Reference data for Universities, Faculties and Specialties
 */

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
router.get('/universities', getUniversities);

/**
 * @swagger
 * /api/v1/academic/universities/{universityId}/faculties:
 *   get:
 *     summary: List all faculties for a specific university
 *     tags: [Academic]
 *     parameters:
 *       - in: path
 *         name: universityId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Array of faculties
 */
router.get('/universities/:universityId/faculties', getFaculties);

/**
 * @swagger
 * /api/v1/academic/faculties/{facultyId}/specialties:
 *   get:
 *     summary: List all specialties for a specific faculty
 *     tags: [Academic]
 *     parameters:
 *       - in: path
 *         name: facultyId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Array of specialties
 */
router.get('/faculties/:facultyId/specialties', getSpecialties);

export default router;
