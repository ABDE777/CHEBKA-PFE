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

export const listUsers = async (req, res) => {
  try {
    const { search, role, status, page = 1, limit = 10 } = req.query;
    const result = await adminService.listAllUsers({
      search,
      role,
      status,
      page: parseInt(page),
      limit: parseInt(limit)
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await syncUserWithDb(req.user);
    const result = await adminService.updateUserById(id, req.body, user.id);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await syncUserWithDb(req.user);
    await adminService.deleteUserById(id, user.id);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const result = await adminService.createNewUser(req.body, user.id);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    const analytics = await adminService.getAnalytics();
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
