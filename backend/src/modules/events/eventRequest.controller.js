import * as eventRequestService from './eventRequest.service.js';
import { syncUserWithDb } from '../users/user.service.js';

/**
 * Submit a new event creation request
 */
export const submitEventRequest = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const request = await eventRequestService.createEventRequest(user.id, req.body);
    res.status(201).json({
      message: 'Event creation request submitted successfully. An admin will review it shortly.',
      request,
    });
  } catch (error) {
    console.error('Error submitting event request:', error);
    res.status(400).json({ message: error.message || 'Failed to submit event request' });
  }
};

/**
 * Get current user's event creation requests
 */
export const getMyEventRequests = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const requests = await eventRequestService.getUserEventRequests(user.id);
    res.json(requests);
  } catch (error) {
    console.error('Error fetching user event requests:', error);
    res.status(500).json({ message: 'Failed to fetch event requests' });
  }
};

/**
 * Get all event creation requests (admin only)
 */
export const getAllEventRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const requests = await eventRequestService.getAllEventRequests({ status });
    res.json(requests);
  } catch (error) {
    console.error('Error fetching all event requests:', error);
    res.status(500).json({ message: 'Failed to fetch event requests' });
  }
};

/**
 * Update event request status (approve/reject) - admin only
 */
export const reviewEventRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewNotes } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be "approved" or "rejected"' });
    }

    const user = await syncUserWithDb(req.user);
    const updatedRequest = await eventRequestService.updateEventRequestStatus(
      id,
      status,
      user.id,
      reviewNotes
    );

    res.json({
      message: `Event request ${status} successfully`,
      request: updatedRequest,
    });
  } catch (error) {
    console.error('Error reviewing event request:', error);
    res.status(500).json({ message: 'Failed to review event request' });
  }
};
