import prisma from '../../database/prisma.js';

/**
 * Create a new event creation request
 * @param {string} userId - The ID of the user requesting event creation
 * @param {object} data - The request data
 */
export const createEventRequest = async (userId, data) => {
  return await prisma.event_creation_requests.create({
    data: {
      requester_user_id: userId,
      title: data.title,
      description: data.description,
      event_type: data.event_type,
      proposed_start_date: new Date(data.proposed_start_date),
      proposed_end_date: new Date(data.proposed_end_date),
      proposed_location: data.proposed_location,
      proposed_city: data.proposed_city,
      proposed_country: data.proposed_country,
      expected_attendees: data.expected_attendees,
      additional_notes: data.additional_notes,
      status: 'pending',
    },
  });
};

/**
 * Get all event creation requests for a specific user
 * @param {string} userId - The user ID
 */
export const getUserEventRequests = async (userId) => {
  return await prisma.event_creation_requests.findMany({
    where: { requester_user_id: userId },
    orderBy: { created_at: 'desc' },
  });
};

/**
 * Get all pending event creation requests (for admin)
 * @param {object} filters - Optional filters
 */
export const getAllEventRequests = async (filters = {}) => {
  const where = {};
  if (filters.status) {
    where.status = filters.status;
  }

  return await prisma.event_creation_requests.findMany({
    where,
    include: {
      users_event_creation_requests_requester_user_idTousers: {
        select: {
          id: true,
          email: true,
          username: true,
        },
      },
    },
    orderBy: { created_at: 'desc' },
  });
};

/**
 * Get a single event request by ID
 * @param {string} requestId - The request ID
 */
export const getEventRequestById = async (requestId) => {
  return await prisma.event_creation_requests.findUnique({
    where: { id: requestId },
    include: {
      users_event_creation_requests_requester_user_idTousers: {
        select: {
          id: true,
          email: true,
          username: true,
        },
      },
      users_event_creation_requests_reviewed_byTousers: {
        select: {
          id: true,
          email: true,
          username: true,
        },
      },
    },
  });
};

/**
 * Update event request status (approve/reject)
 * @param {string} requestId - The request ID
 * @param {string} status - The new status ('approved' or 'rejected')
 * @param {string} reviewerId - The admin user ID
 * @param {string} reviewNotes - Optional review notes
 */
export const updateEventRequestStatus = async (requestId, status, reviewerId, reviewNotes = null) => {
  return await prisma.event_creation_requests.update({
    where: { id: requestId },
    data: {
      status,
      reviewed_by: reviewerId,
      review_notes: reviewNotes,
      reviewed_at: new Date(),
    },
  });
};
