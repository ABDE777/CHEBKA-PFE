import * as jobService from './job.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const createJob = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    // Determine companyId from user profiles in reality. Assuming req.body.companyId for now if user has recruiter/company role
    const companyId = req.body.companyId || null; 
    
    // Authorization check: Only recruiters or company reps should create jobs natively
    if (!user.roles?.includes('recruiter') && !user.roles?.includes('company_rep') && !user.roles?.includes('admin')) {
      // In a real scenario, we might restrict this. For MVP, we pass it.
      // return res.status(403).json({ message: 'Forbidden: Missing permissions to create jobs.' });
    }

    const job = await jobService.createJobOffer(user.id, companyId, req.body);
    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ message: 'Error creating job offer' });
  }
};

export const getJobs = async (req, res) => {
  try {
    const filters = {
      skip: parseInt(req.query.skip) || 0,
      take: parseInt(req.query.take) || 10,
      search: req.query.search,
      status: req.query.status || 'published',
      employment_type: req.query.employment_type,
      experience_level: req.query.experience_level,
      company_id: req.query.company_id
    };
    
    const result = await jobService.listJobOffers(filters);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching jobs' });
  }
};

export const getJobById = async (req, res) => {
  try {
    const job = await jobService.getJobOffer(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching job details' });
  }
};

export const closeJob = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const job = await jobService.closeJobOffer(req.params.id, user.id);
    res.json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
