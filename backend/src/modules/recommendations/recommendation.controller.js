import * as recommendationService from './recommendation.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const getJobRecommendationsForMe = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const jobs = await recommendationService.getRecommendedJobsForUser(user.id);
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching recommendations' });
  }
};

export const getCandidateRecommendationsForJob = async (req, res) => {
  const { jobId } = req.params;
  try {
    const candidates = await recommendationService.getRecommendedCandidatesForJob(jobId);
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching candidates' });
  }
};
