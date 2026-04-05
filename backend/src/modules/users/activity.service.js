import prisma from '../../database/prisma.js';

/**
 * Get user's complete activity feed
 */
export const getUserActivity = async (userId) => {
  const [
    jobApplications,
    eventRegistrations,
    projectRequests,
    notifications
  ] = await Promise.all([
    // Job applications
    prisma.job_applications.findMany({
      where: { user_id: userId },
      include: {
        job_offers: {
          include: {
            companies: true
          }
        }
      },
      orderBy: { applied_at: 'desc' }
    }),
    
    // Event registrations
    prisma.event_registrations.findMany({
      where: { user_id: userId },
      include: {
        events: true
      },
      orderBy: { registered_at: 'desc' }
    }),
    
    // Project join requests captured in activity logs
    prisma.activity_logs.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' }
    }),
    
    // Recent notifications
    prisma.notifications.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
      take: 10
    })
  ]);

  const mappedProjectRequests = projectRequests
    .filter((entry) => entry.action === 'project_join_request')
    .map((entry) => ({
      id: entry.id,
      type: 'project_request',
      status: entry.metadata?.status || 'pending',
      title: entry.metadata?.projectTitle || 'Unknown Project',
      requestedAt: entry.created_at,
      owner: entry.metadata?.ownerName || null,
      projectId: entry.entity_id,
      message: entry.metadata?.message || '',
    }));

  return {
    jobApplications: jobApplications.map(app => ({
      id: app.id,
      type: 'job_application',
      status: app.status,
      title: app.job_offers?.title || 'Unknown Job',
      company: app.job_offers?.companies?.name || 'Unknown Company',
      appliedAt: app.applied_at,
      updatedAt: app.updated_at
    })),
    
    eventRegistrations: eventRegistrations.map(reg => ({
      id: reg.id,
      type: 'event_registration',
      status: reg.status || 'confirmed',
      title: reg.events?.title || 'Unknown Event',
      date: reg.events?.start_date,
      registeredAt: reg.registered_at,
      location: reg.events?.city
    })),
    
    projectRequests: mappedProjectRequests,
    projectJoinRequests: mappedProjectRequests,
    
    notifications: notifications.map(notif => ({
      id: notif.id,
      type: 'notification',
      title: notif.title,
      message: notif.message,
      isRead: notif.is_read,
      createdAt: notif.created_at,
      relatedType: notif.related_entity_type,
      relatedId: notif.related_entity_id
    }))
  };
};

/**
 * Get user's job applications
 */
export const getUserJobApplications = async (userId) => {
  return await prisma.job_applications.findMany({
    where: { user_id: userId },
    include: {
      job_offers: {
        include: {
          companies: true
        }
      }
    },
    orderBy: { applied_at: 'desc' }
  });
};

/**
 * Get user's project requests/memberships
 */
export const getUserProjectRequests = async (userId) => {
  const entries = await prisma.activity_logs.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' }
  });

  return entries
    .filter((entry) => entry.action === 'project_join_request')
    .map((entry) => ({
      id: entry.id,
      project_id: entry.entity_id,
      title: entry.metadata?.projectTitle || 'Unknown Project',
      status: entry.metadata?.status || 'pending',
      owner: entry.metadata?.ownerName || null,
      message: entry.metadata?.message || '',
      created_at: entry.created_at,
    }));
};

/**
 * Get user's event registrations
 */
export const getUserEventRegistrations = async (userId) => {
  return await prisma.event_registrations.findMany({
    where: { user_id: userId },
    include: {
      events: true
    },
    orderBy: { registered_at: 'desc' }
  });
};
