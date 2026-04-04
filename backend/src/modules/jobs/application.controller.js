import * as applicationService from './application.service.js';

export const apply = async (req, res) => {
  const { jobId } = req.params;
  try {
    const application = await applicationService.applyForJob(req.user.id, jobId, req.body);
    res.status(201).json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMyApplications = async (req, res) => {
  try {
    const applications = await applicationService.getUserApplications(req.user.id);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const getApplicantsForJob = async (req, res) => {
  const { jobId } = req.params;
  try {
    const applicants = await applicationService.getJobApplications(jobId, req.user.id);
    res.json(applicants);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateStatus = async (req, res) => {
  const { applicationId } = req.params;
  const { status } = req.body;
  try {
    const application = await applicationService.updateApplicationStatus(applicationId, req.user.id, status);
    res.json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
