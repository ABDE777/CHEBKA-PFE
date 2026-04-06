import * as notificationRepo from './notification.repository.js';
import prisma from '../../database/prisma.js';

// io will be injected from server.js to allow real-time push
let _io = null;
export const setIo = (io) => { _io = io; };

// Notification templates for consistent formatting
const TEMPLATES = {
  project_invite: {
    title: (data) => `New Project Invitation`,
    message: (data) => `You've been invited to join "${data.projectName}" by ${data.inviterName}`,
    type: 'project',
  },
  job_match: {
    title: (data) => `New Job Match`,
    message: (data) => `Found ${data.count || 'a'} new job${data.count > 1 ? 's' : ''} matching your profile`,
    type: 'job',
  },
  document_processed: {
    title: (data) => `Document Processed`,
    message: (data) => `Your document "${data.filename}" has been successfully processed`,
    type: 'document',
  },
  message_received: {
    title: (data) => `New Message`,
    message: (data) => `${data.senderName} sent you a message${data.chatroomName ? ` in "${data.chatroomName}"` : ''}`,
    type: 'message',
  },
  application_status: {
    title: (data) => `Application Update`,
    message: (data) => `Your application for "${data.jobTitle}" is now ${data.status}`,
    type: 'application',
  },
  profile_milestone: {
    title: (data) => `Profile Milestone`,
    message: (data) => `Great job! Your profile is now ${data.completeness}% complete`,
    type: 'profile',
  },
};

/**
 * Send notification with template support
 */
export const sendNotification = async (userId, templateName, data = {}, customOptions = {}) => {
  try {
    // Check user notification preferences
    const prefs = await getUserNotificationPreferences(userId);
    const template = TEMPLATES[templateName];

    if (!template) {
      console.error('Unknown notification template:', templateName);
      return null;
    }

    // Check if user wants this type of notification
    const notificationType = template.type;
    if (prefs[notificationType] === false) {
      return null; // User disabled this type
    }

    const title = template.title(data);
    const message = template.message(data);

    const notification = await notificationRepo.create({
      user_id: userId,
      type: notificationType,
      title,
      message,
      related_entity_type: customOptions.relatedEntityType || null,
      related_entity_id: customOptions.relatedEntityId || null,
      data_json: data, // Store additional data
    });

    // Emit to user's socket room if connected
    if (_io) {
      _io.to(`user:${userId}`).emit('notification:new', {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        data: notification.data_json,
        createdAt: notification.created_at,
      });
    }

    return notification;
  } catch (error) {
    console.error('Notification creation failed:', {
      userId,
      template: templateName,
      message: error.message,
    });
    return null;
  }
};

/**
 * Send batch notifications to multiple users
 */
export const sendBatchNotifications = async (userIds, templateName, data = {}) => {
  const results = [];

  for (const userId of userIds) {
    try {
      const notification = await sendNotification(userId, templateName, data);
      if (notification) {
        results.push(notification);
      }
    } catch (error) {
      console.error(`Failed to send notification to user ${userId}:`, error.message);
    }
  }

  return results;
};

/**
 * Get user notification preferences
 */
const getUserNotificationPreferences = async (userId) => {
  try {
    const prefs = await prisma.notification_preferences.findUnique({
      where: { user_id: userId },
    });

    if (!prefs) {
      // Create default preferences
      return await prisma.notification_preferences.create({
        data: { user_id: userId },
      });
    }

    return prefs;
  } catch (error) {
    console.error('Failed to get notification preferences:', error.message);
    // Return defaults
    return {
      project: true,
      job: true,
      document: true,
      message: true,
      application: true,
      profile: true,
    };
  }
};

/**
 * Get paginated notifications for user
 */
export const getUserNotifications = async (userId, options = {}) => {
  const {
    page = 1,
    limit = 20,
    unreadOnly = false,
    type = null,
  } = options;

  const skip = (page - 1) * limit;

  const where = {
    user_id: userId,
  };

  if (unreadOnly) {
    where.is_read = false;
  }

  if (type) {
    where.type = type;
  }

  const [notifications, total] = await Promise.all([
    prisma.notifications.findMany({
      where,
      orderBy: { created_at: 'desc' },
      skip,
      take: limit,
    }),
    prisma.notifications.count({ where }),
  ]);

  return {
    notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: page * limit < total,
    },
  };
};

export const readNotification = async (notificationId, userId) => {
  return await notificationRepo.markAsRead(notificationId, userId);
};

export const readAllNotifications = async (userId) => {
  return await notificationRepo.markAllAsRead(userId);
};
