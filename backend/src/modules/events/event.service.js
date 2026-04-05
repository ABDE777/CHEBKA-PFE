import * as eventRepo from './event.repository.js';

const requiresApproval = (organizer) =>
  organizer?.global_role === 'company_rep' ||
  organizer?.subscription_tier === 'premium' ||
  organizer?.subscription_tier === 'enterprise';

const mapEvent = (event) => ({
  ...event,
  approval_required: requiresApproval(event.users),
  registrations_count: event._count?.event_registrations || 0,
  organizer: event.users
    ? {
        id: event.users.id,
        username: event.users.username,
        global_role: event.users.global_role,
        subscription_tier: event.users.subscription_tier,
        profile: event.users.profiles || null,
      }
    : null,
});

export const createEvent = async (userId, eventData) => {
  const {
    title,
    description,
    start_date,
    end_date,
    address,
    city,
    country,
    price,
    capacity,
    registration_url,
    company_id,
    is_external = false,
    external_organizer,
    status = 'published',
  } = eventData;

  const event = await eventRepo.create({
    organizer_user_id: userId,
    company_id,
    title,
    description,
    start_date: new Date(start_date),
    end_date: new Date(end_date),
    address,
    city,
    country,
    price,
    capacity,
    registration_url,
    status,
    is_external,
    external_organizer,
  });

  return mapEvent(event);
};

export const getEvent = async (eventId) => {
  const event = await eventRepo.findById(eventId);
  if (!event || event.deleted_at) {
    throw new Error('Event not found');
  }

  return mapEvent(event);
};

export const listEvents = async (filters) => {
  const result = await eventRepo.findAll(filters);

  return {
    ...result,
    items: result.items.map(mapEvent),
  };
};

export const mapEventRecord = mapEvent;
export const eventRequiresApproval = requiresApproval;
