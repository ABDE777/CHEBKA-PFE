import prisma from '../../database/prisma.js';
import * as eventRepo from './event.repository.js';
import * as notificationService from '../notifications/notification.service.js';
import { eventRequiresApproval, mapEventRecord } from './event.service.js';

export const registerForEvent = async (userId, eventId) => {
  const event = await eventRepo.findById(eventId);
  
  if (!event) throw new Error('Event not found');
  if (event.status !== 'published') throw new Error('Event is not open for registration');
  if (event.registration_url) throw new Error('This event uses an external registration link');
  
  // Check capacity
  if (event.capacity && event._count.event_registrations >= event.capacity) {
    throw new Error('Event is full');
  }

  // Check if already registered
  const existing = await prisma.event_registrations.findFirst({
    where: { event_id: eventId, user_id: userId }
  });

  if (existing) throw new Error('Already registered for this event');

  const needsApproval = eventRequiresApproval(event.users);

  const registration = await prisma.event_registrations.create({
    data: { 
      event_id: eventId, 
      user_id: userId,
      status: needsApproval ? 'pending' : 'confirmed'
    }
  });

  // Notify organizer
  if (event.organizer_user_id !== userId) {
    await notificationService.sendNotification(
      event.organizer_user_id,
      needsApproval ? 'event_registration_pending' : 'event_registration',
      needsApproval ? 'Nouvelle Inscription en Attente' : 'Nouvelle Inscription',
      `Quelqu'un s'est inscrit à votre événement "${event.title}"${needsApproval ? ' et nécessite votre approbation' : ''}`,
      { type: 'event', id: eventId }
    );
  }

  return {
    ...registration,
    event: mapEventRecord(event),
  };
};

export const getUserRegistrations = async (userId) => {
  const registrations = await prisma.event_registrations.findMany({
    where: { user_id: userId },
    include: {
      events: {
        include: {
          companies: true,
          users: {
            select: {
              id: true,
              username: true,
              global_role: true,
              subscription_tier: true,
              profiles: true,
            },
          },
          event_images: true,
          _count: {
            select: {
              event_registrations: true,
            },
          },
        },
      },
    },
    orderBy: { registered_at: 'desc' }
  });

  return registrations.map((registration) => ({
    ...registration,
    events: registration.events ? mapEventRecord(registration.events) : null,
  }));
};

export const updateRegistrationStatus = async (registrationId, status, organizerId) => {
  // Verify the organizer is updating the registration
  const registration = await prisma.event_registrations.findFirst({
    where: { id: registrationId },
    include: { 
      events: {
        include: { users: true }
      }
    }
  });

  if (!registration) {
    throw new Error('Registration not found');
  }

  if (registration.events.organizer_user_id !== organizerId) {
    throw new Error('Only the event organizer can update registration status');
  }

  const updatedRegistration = await prisma.event_registrations.update({
    where: { id: registrationId },
    data: { status }
  });

  // Notify the user about status change
  await notificationService.sendNotification(
    registration.user_id,
    'event_registration_update',
    status === 'confirmed' ? 'Inscription Confirmée' : 'Inscription Rejetée',
    `Votre inscription à l'événement "${registration.events.title}" a été ${status === 'confirmed' ? 'confirmée' : 'rejetée'}`,
    { type: 'event', id: registration.event_id }
  );

  return updatedRegistration;
};
