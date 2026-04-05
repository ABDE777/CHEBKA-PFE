import { Router } from 'express';
import { getMe, updateProfile, addSkill, removeSkill, getProfile, getSkills } from './user.controller.js';
import { getEducation, addEducation, updateEducation, deleteEducation } from './education.controller.js';
import { getExperience, addExperience, updateExperience, deleteExperience } from './experience.controller.js';
import { getCertificates, addCertificate, updateCertificate, deleteCertificate } from './certificate.controller.js';
import { getUserLanguages, addLanguage, updateLanguage, removeLanguage, getAllLanguages } from './language.controller.js';
import { getSoftSkills, addSoftSkill, removeSoftSkill } from './softskill.controller.js';
import {
  getExternalProjects,
  addExternalProject,
  updateExternalProject,
  deleteExternalProject,
} from './externalProject.controller.js';
import { uploadAvatar, uploadBanner } from './profile.controller.js';
import { getUserActivity, getUserJobApplications, getUserProjectRequests, getUserEventRegistrations } from './activity.controller.js';
import { getCVData, generateCV } from './cv.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import uploadProfileImage from '../../middlewares/uploadProfileImage.js';

const router = Router();

router.use(authenticate)

/**
 * @swagger
 * /api/v1/users/me:
 *   get:
 *     summary: Retrieve currently authenticated user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 */
router.get('/me', getMe);

/**
 * @swagger
 * /api/v1/users/profile:
 *   get:
 *     summary: Get current authenticated user profile metadata
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile data
 */
router.get('/profile', getProfile);

/**
 * @swagger
 * /api/v1/users/profile:
 *   patch:
 *     summary: Update current user profile (bio, headline)
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Profile' }
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.patch('/profile', updateProfile);

/**
 * @swagger
 * /api/v1/users/profile/avatar:
 *   post:
 *     summary: Upload avatar image
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Avatar uploaded successfully
 */
router.post('/profile/avatar', uploadProfileImage.single('avatar'), uploadAvatar);

/**
 * @swagger
 * /api/v1/users/profile/banner:
 *   post:
 *     summary: Upload banner image
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               banner:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Banner uploaded successfully
 */
router.post('/profile/banner', uploadProfileImage.single('banner'), uploadBanner);

/**
 * @swagger
 * /api/v1/users/skills:
 *   get:
 *     summary: List all available skills for autocomplete
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term to filter skills
 *     responses:
 *       200:
 *         description: List of skills
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   category:
 *                     type: string
 */
router.get('/skills', getSkills);

/**
 * @swagger
 * /api/v1/users/skills:
 *   post:
 *     summary: Add a technical skill to user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               skillId: { type: 'string' }
 *     responses:
 *       201:
 *         description: Skill added
 */
router.post('/skills', addSkill);

/**
 * @swagger
 * /api/v1/users/skills/{skillId}:
 *   delete:
 *     summary: Remove a technical skill from user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: skillId
 *         required: true
 *         schema: { type: 'string' }
 *     responses:
 *       200:
 *         description: Skill removed
 */
router.delete('/skills/:skillId', removeSkill);

/**
 * @swagger
 * /api/v1/users/education:
 *   get:
 *     summary: Get user's education entries
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of education entries
 */
router.get('/education', getEducation);

/**
 * @swagger
 * /api/v1/users/education:
 *   post:
 *     summary: Add education entry
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               institution_name: { type: string }
 *               degree: { type: string }
 *               field_of_study: { type: string }
 *               start_date: { type: string }
 *               end_date: { type: string }
 *               grade: { type: string }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Education entry created
 */
router.post('/education', addEducation);

/**
 * @swagger
 * /api/v1/users/education/{id}:
 *   patch:
 *     summary: Update education entry
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               institution_name: { type: string }
 *               degree: { type: string }
 *               field_of_study: { type: string }
 *               start_date: { type: string }
 *               end_date: { type: string }
 *               grade: { type: string }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: Education entry updated
 */
router.patch('/education/:id', updateEducation);

/**
 * @swagger
 * /api/v1/users/education/{id}:
 *   delete:
 *     summary: Delete education entry
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Education entry deleted
 */
router.delete('/education/:id', deleteEducation);

/**
 * @swagger
 * /api/v1/users/experience:
 *   get:
 *     summary: Get user's experience entries
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of experience entries
 */
router.get('/experience', getExperience);

/**
 * @swagger
 * /api/v1/users/experience:
 *   post:
 *     summary: Add experience entry
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               company_name: { type: string }
 *               job_title: { type: string }
 *               employment_type: { type: string }
 *               location: { type: string }
 *               start_date: { type: string }
 *               end_date: { type: string }
 *               is_current: { type: boolean }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Experience entry created
 */
router.post('/experience', addExperience);

/**
 * @swagger
 * /api/v1/users/experience/{id}:
 *   patch:
 *     summary: Update experience entry
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               company_name: { type: string }
 *               job_title: { type: string }
 *               employment_type: { type: string }
 *               location: { type: string }
 *               start_date: { type: string }
 *               end_date: { type: string }
 *               is_current: { type: boolean }
 *               description: { type: string }
 *     responses:
 *       200:
 *         description: Experience entry updated
 */
router.patch('/experience/:id', updateExperience);

/**
 * @swagger
 * /api/v1/users/experience/{id}:
 *   delete:
 *     summary: Delete experience entry
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Experience entry deleted
 */
router.delete('/experience/:id', deleteExperience);

/**
 * @swagger
 * /api/v1/users/certificates:
 *   get:
 *     summary: Get user's certificates
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of certificates
 */
router.get('/certificates', getCertificates);

/**
 * @swagger
 * /api/v1/users/certificates:
 *   post:
 *     summary: Add certificate
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               issuing_organization: { type: string }
 *               issue_date: { type: string }
 *               expiration_date: { type: string }
 *               credential_id: { type: string }
 *               credential_url: { type: string }
 *     responses:
 *       201:
 *         description: Certificate created
 */
router.post('/certificates', addCertificate);

/**
 * @swagger
 * /api/v1/users/certificates/{id}:
 *   delete:
 *     summary: Delete certificate
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Certificate deleted
 */
router.delete('/certificates/:id', deleteCertificate);

/**
 * @swagger
 * /api/v1/users/certificates/{id}:
 *   patch:
 *     summary: Update certificate
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               issuing_organization: { type: string }
 *               issue_date: { type: string }
 *               expiration_date: { type: string }
 *               credential_id: { type: string }
 *               credential_url: { type: string }
 *     responses:
 *       200:
 *         description: Certificate updated
 */
router.patch('/certificates/:id', updateCertificate);

/**
 * @swagger
 * /api/v1/users/languages:
 *   get:
 *     summary: Get user's languages
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of user languages
 */
router.get('/languages', getUserLanguages);

/**
 * @swagger
 * /api/v1/users/languages:
 *   post:
 *     summary: Add language to user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               language_id: { type: string }
 *               proficiency_level: { type: integer, minimum: 1, maximum: 5 }
 *     responses:
 *       201:
 *         description: Language added
 */
router.post('/languages', addLanguage);

/**
 * @swagger
 * /api/v1/users/languages/{id}:
 *   patch:
 *     summary: Update language proficiency
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               proficiency_level: { type: integer, minimum: 1, maximum: 5 }
 *     responses:
 *       200:
 *         description: Language proficiency updated
 */
router.patch('/languages/:id', updateLanguage);

/**
 * @swagger
 * /api/v1/users/languages/{id}:
 *   delete:
 *     summary: Remove language from user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Language removed
 */
router.delete('/languages/:id', removeLanguage);

/**
 * @swagger
 * /api/v1/users/languages/all:
 *   get:
 *     summary: Get all available languages
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of all languages
 */
router.get('/languages/all', getAllLanguages);

/**
 * @swagger
 * /api/v1/users/soft-skills:
 *   get:
 *     summary: Get user's soft skills
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of user soft skills
 */
router.get('/soft-skills', getSoftSkills);

/**
 * @swagger
 * /api/v1/users/soft-skills:
 *   post:
 *     summary: Add soft skill to user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               soft_skill_id: { type: string }
 *     responses:
 *       201:
 *         description: Soft skill added
 */
router.post('/soft-skills', addSoftSkill);

/**
 * @swagger
 * /api/v1/users/soft-skills/{id}:
 *   delete:
 *     summary: Remove soft skill from user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Soft skill removed
 */
router.delete('/soft-skills/:id', removeSoftSkill);

/**
 * @swagger
 * /api/v1/users/external-projects:
 *   get:
 *     summary: Get user's portfolio projects
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of portfolio projects
 */
router.get('/external-projects', getExternalProjects);

/**
 * @swagger
 * /api/v1/users/external-projects:
 *   post:
 *     summary: Add a portfolio project to the user profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Portfolio project created
 */
router.post('/external-projects', addExternalProject);

/**
 * @swagger
 * /api/v1/users/external-projects/{id}:
 *   patch:
 *     summary: Update a portfolio project
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Portfolio project updated
 */
router.patch('/external-projects/:id', updateExternalProject);

/**
 * @swagger
 * /api/v1/users/external-projects/{id}:
 *   delete:
 *     summary: Delete a portfolio project
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Portfolio project deleted
 */
router.delete('/external-projects/:id', deleteExternalProject);

// === ACTIVITY FEED ===
/**
 * @swagger
 * /api/v1/users/activity:
 *   get:
 *     summary: Get user's complete activity feed
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Activity feed with job applications, event registrations, project memberships, and notifications
 */
router.get('/activity', getUserActivity);

/**
 * @swagger
 * /api/v1/users/applications:
 *   get:
 *     summary: Get user's job applications
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's job applications
 */
router.get('/applications', getUserJobApplications);

/**
 * @swagger
 * /api/v1/users/project-requests:
 *   get:
 *     summary: Get user's project requests/memberships
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's project memberships and requests
 */
router.get('/project-requests', getUserProjectRequests);

/**
 * @swagger
 * /api/v1/users/event-registrations:
 *   get:
 *     summary: Get user's event registrations
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's event registrations
 */
router.get('/event-registrations', getUserEventRegistrations);

// === CV BUILDER ===
/**
 * @swagger
 * /api/v1/users/cv-data:
 *   get:
 *     summary: Get user's CV data for builder
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User's complete CV data including profile, experience, education, skills, etc.
 */
router.get('/cv-data', getCVData);

/**
 * @swagger
 * /api/v1/users/generate-cv:
 *   post:
 *     summary: Generate CV PDF from user data
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               template: { type: 'string' }
 *               sections: { type: 'array' }
 *     responses:
 *       200:
 *         description: CV PDF generated successfully
 */
router.post('/generate-cv', generateCV);

export default router;
