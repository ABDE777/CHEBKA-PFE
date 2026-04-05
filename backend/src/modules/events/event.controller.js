import * as eventService from './event.service.js';
import * as registrationService from './registration.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const createEvent = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const event = await eventService.createEvent(user.id, req.body);
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getEvents = async (req, res) => {
  try {
    const filters = {
      skip: parseInt(req.query.skip) || 0,
      take: parseInt(req.query.take) || 10,
      status: req.query.status || 'published',
      search: req.query.search || ''
    };
    const events = await eventService.listEvents(filters);
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching events' });
  }
};

export const getEvent = async (req, res) => {
  try {
    const event = await eventService.getEvent(req.params.id);
    res.json(event);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const register = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await syncUserWithDb(req.user);
    const signup = await registrationService.registerForEvent(user.id, id);
    res.status(201).json(signup);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMyRegistrations = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const registrations = await registrationService.getUserRegistrations(user.id);
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching registrations' });
  }
};

export const updateRegistrationStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  try {
    const user = await syncUserWithDb(req.user);
    const updatedRegistration = await registrationService.updateRegistrationStatus(id, status, user.id);
    res.json(updatedRegistration);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Error updating registration status' });
  }
};
