import { Router } from 'express';
import { getUniversities, getFaculties, getSpecialties } from './academic.controller.js';

const router = Router();

// Public routes for academic references
router.get('/universities', getUniversities);
router.get('/universities/:universityId/faculties', getFaculties);
router.get('/faculties/:facultyId/specialties', getSpecialties);

export default router;
