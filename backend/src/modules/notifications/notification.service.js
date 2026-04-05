import * as notificationRepo from './notification.repository.js';

// io will be injected from server.js to allow real-time push
let _io = null;
export const setIo = (io) => { _io = io; };

export const sendNotification = async (userId, type, title, message, relatedEntity = null) => {
  try {
    const notification = await notificationRepo.create({
      user_id: userId,
      type,
      title,
      message,
      related_entity_type: relatedEntity?.type || null,
      related_entity_id: relatedEntity?.id || null,
    });

    // Emit to user's socket room if connected
    if (_io) {
      _io.to(`user:${userId}`).emit('notification:new', notification);
    }

    return notification;
  } catch (error) {
    console.error('Notification creation failed:', {
      userId,
      type,
      message: error.message,
    });
    return null;
  }
};

export const getUserNotifications = async (userId) => {
  return await notificationRepo.getUnreadForUser(userId);
};

export const readNotification = async (notificationId, userId) => {
  return await notificationRepo.markAsRead(notificationId, userId);
};

export const readAllNotifications = async (userId) => {
  return await notificationRepo.markAllAsRead(userId);
};
