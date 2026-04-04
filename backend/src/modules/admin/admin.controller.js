import * as adminService from './admin.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const getStats = async (req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard stats' });
  }
};

export const listVerificationRequests = async (req, res) => {
  try {
    const requests = await adminService.listVerifications();
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching verification requests' });
  }
};

export const verifyCompany = async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  try {
    const user = await syncUserWithDb(req.user);
    const result = await adminService.processVerification(user.id, id, status, notes);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
