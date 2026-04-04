import { Router } from 'express';
import { upload, getMyDocuments } from './document.controller.js';
import { uploadMiddleware } from './document.service.js';
import { authMiddleware } from '../../middlewares/auth.middleware.js';

const router = Router();

/**
 * @swagger
 * /api/v1/documents/upload:
 *   post:
 *     summary: Upload a new document (CV, Portofolio)
 *     tags: [Documents]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Document uploaded and saved
 */
router.post('/upload', authMiddleware, uploadMiddleware.single('file'), upload);

/**
 * @swagger
 * /api/v1/documents/me:
 *   get:
 *     summary: Get all documents uploaded by the user
 *     tags: [Documents]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Array of document objects
 */
router.get('/me', authMiddleware, getMyDocuments);

export default router;
