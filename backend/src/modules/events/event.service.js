import * as eventRepo from './event.repository.js';

export const createEvent = async (userId, eventData) => {
  // Simple proxy to repository. Admin / Company constraints applied in controller.
  return await eventRepo.create({
    ...eventData,
    organizer_user_id: userId,
  });
};

export const getEvent = async (eventId) => {
  const event = await eventRepo.findById(eventId);
  if (!event) throw new Error('Event not found');
  return event;
};

export const listEvents = async (filters) => {
  return await eventRepo.findAll(filters);
};
