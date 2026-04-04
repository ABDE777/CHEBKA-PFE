import prisma from '../../database/prisma.js';
import * as eventRepo from './event.repository.js';
import * as notificationService from '../notifications/notification.service.js';

export const registerForEvent = async (userId, eventId) => {
  const event = await eventRepo.findById(eventId);
  
  if (!event) throw new Error('Event not found');
  if (event.status !== 'published') throw new Error('Event is not open for registration');
  
  // Check capacity
  if (event.capacity && event._count.event_registrations >= event.capacity) {
    throw new Error('Event is full');
  }

  // Check if already registered
  const existing = await prisma.event_registrations.findFirst({
    where: { event_id: eventId, user_id: userId }
  });

  if (existing) throw new Error('Already registered for this event');

  const registration = await prisma.event_registrations.create({
    data: { event_id: eventId, user_id: userId }
  });

  // Notify organizer
  if (event.organizer_user_id !== userId) {
    await notificationService.sendNotification(
      event.organizer_user_id,
      'event_registration',
      'Nouvelle Inscription',
      `Quelqu'un s'est inscrit à votre événement "${event.title}"`,
      { type: 'event', id: eventId }
    );
  }

  return registration;
};

export const getUserRegistrations = async (userId) => {
  return await prisma.event_registrations.findMany({
    where: { user_id: userId },
    include: { events: true },
    orderBy: { registered_at: 'desc' }
  });
};
