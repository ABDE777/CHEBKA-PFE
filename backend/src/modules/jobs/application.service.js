import * as applicationRepo from './application.repository.js';
import * as jobRepo from './job.repository.js';
import * as notificationService from '../notifications/notification.service.js';

export const applyForJob = async (userId, jobId, applicationData) => {
  const cover_letter = applicationData.cover_letter ?? applicationData.coverLetter;
  const resume_document_id = applicationData.resume_document_id ?? applicationData.resumeDocumentId;

  // Check if job exists and is open
  const job = await jobRepo.findById(jobId);
  if (!job) throw new Error('Job offer not found');
  if (job.status !== 'published') throw new Error('Job offer is not open for applications');

  // Check if already applied
  const existingApp = await applicationRepo.findByUserAndJob(userId, jobId);
  if (existingApp) throw new Error('You have already applied to this job offer');

  const application = await applicationRepo.create({
    user_id: userId,
    job_offer_id: jobId,
    cover_letter,
    resume_document_id
  });

  // Notify job creator
  if (job.created_by !== userId) {
    await notificationService.sendNotification(
      job.created_by,
      'new_application',
      'Nouvelle candidature',
      `Quelqu'un a postulé à votre offre: "${job.title}"`,
      { type: 'job_application', id: application.id }
    );
  }

  return application;
};

export const getUserApplications = async (userId) => {
  return await applicationRepo.findByUserId(userId);
};

export const getJobApplications = async (jobId, userId) => {
  const job = await jobRepo.findById(jobId);
  if (!job) throw new Error('Job offer not found');
  
  // Basic security: only creator can see applicants
  if (job.created_by !== userId) {
    throw new Error('Unauthorized to view applicants for this job');
  }

  return await applicationRepo.findByJobId(jobId);
};

export const updateApplicationStatus = async (applicationId, userId, newStatus) => {
  const application = await applicationRepo.findById(applicationId);
  if (!application) throw new Error('Application not found');

  // Check if the user trying to update is the job manager
  if (application.job_offers.created_by !== userId) {
    throw new Error('Unauthorized to update this application');
  }

  const updatedApp = await applicationRepo.updateStatus(applicationId, newStatus);

  // Notify applicant of status change
  await notificationService.sendNotification(
    application.user_id,
    'application_status_update',
    'Mise à jour de votre candidature',
    `Votre candidature pour "${application.job_offers.title}" est passée au statut: ${newStatus}`,
    { type: 'job_application', id: applicationId }
  );

  return updatedApp;
};
