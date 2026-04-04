import { Router } from 'express';
import { 
  getCompanies, 
  getCompanyById, 
  createCompany, 
  updateCompany, 
  requestVerification,
  getMyCompanyMemberships 
} from './company.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import requireRole from '../../middlewares/requireRole.js';

const router = Router();

/**
 * @swagger
 * /api/v1/companies:
 *   get:
 *     summary: List all companies
 *     tags: [Companies]
 *     responses:
 *       200:
 *         description: Array of companies
 *   post:
 *     summary: Create a new company
 *     tags: [Companies]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Created company
 */
router.get('/', getCompanies);
router.post('/', authenticate, requireRole('admin', 'company_rep'), createCompany);

/**
 * @swagger
 * /api/v1/companies/my-memberships:
 *   get:
 *     summary: Get current user's company memberships
 *     tags: [Companies]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Array of company memberships
 */
router.get('/my-memberships', authenticate, getMyCompanyMemberships);

/**
 * @swagger
 * /api/v1/companies/{id}:
 *   get:
 *     summary: Get details of a specific company
 *     tags: [Companies]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Company details
 *   patch:
 *     summary: Update a company
 *     tags: [Companies]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Updated company
 */
router.get('/:id', getCompanyById);
router.patch('/:id', authenticate, updateCompany);

/**
 * @swagger
 * /api/v1/companies/{id}/verify:
 *   post:
 *     summary: Request verification for a company
 *     tags: [Companies]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       201:
 *         description: Verification request created
 */
router.post('/:id/verify', authenticate, requestVerification);

export default router;
