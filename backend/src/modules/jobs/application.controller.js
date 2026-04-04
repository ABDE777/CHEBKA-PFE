import * as applicationService from './application.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const apply = async (req, res) => {
  const { jobId } = req.params;
  try {
    const user = await syncUserWithDb(req.user);
    const application = await applicationService.applyForJob(user.id, jobId, req.body);
    res.status(201).json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const applications = await applicationService.getUserApplications(user.id);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications' });
  }
};

export const getApplicantsForJob = async (req, res) => {
  const { jobId } = req.params;
  try {
    const user = await syncUserWithDb(req.user);
    const applicants = await applicationService.getJobApplications(jobId, user.id);
    res.json(applicants);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateStatus = async (req, res) => {
  const { applicationId } = req.params;
  const { status } = req.body;
  try {
    const user = await syncUserWithDb(req.user);
    const application = await applicationService.updateApplicationStatus(applicationId, user.id, status);
    res.json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
