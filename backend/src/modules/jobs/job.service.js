import * as jobRepo from './job.repository.js';
import * as notificationService from '../notifications/notification.service.js';

export const createJobOffer = async (userId, companyId = null, jobData) => {
  const { 
    title, description, employment_type, work_mode, location, 
    salary_min, salary_max, experience_level, is_external, 
    external_company_name, application_url, expires_at,
    skills, soft_skills 
  } = jobData;

  const data = {
    title, description, employment_type, work_mode, location,
    salary_min, salary_max, experience_level, is_external,
    external_company_name, application_url, expires_at,
    status: 'published',
    created_by: userId,
    ...(companyId && { company_id: companyId }),
  };

  if (skills && skills.length > 0) {
    data.job_offer_skills = {
      create: skills.map(skill => ({
        skill_id: skill.id,
        is_required: skill.is_required !== false,
        priority: skill.priority || 1
      }))
    };
  }

  if (soft_skills && soft_skills.length > 0) {
    data.job_offer_soft_skills = {
      create: soft_skills.map(skill => ({
        soft_skill_id: skill.id,
        priority: skill.priority || 1
      }))
    };
  }

  return await jobRepo.create(data);
};

export const getJobOffer = async (jobId) => {
  return await jobRepo.findById(jobId);
};

export const listJobOffers = async (filters) => {
  return await jobRepo.findAll(filters);
};

export const closeJobOffer = async (jobId, userId) => {
  const job = await jobRepo.findById(jobId);
  if (!job) throw new Error('Job not found');
  if (job.created_by !== userId) throw new Error('Unauthorized to close this job offer');

  return await jobRepo.update(jobId, { status: 'closed' });
};
