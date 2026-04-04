import prisma from '../../database/prisma.js';

export const create = async (notificationData) => {
  return await prisma.notifications.create({ data: notificationData });
};

export const getUnreadForUser = async (userId, limit = 50) => {
  return await prisma.notifications.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' },
    take: limit,
  });
};

export const markAsRead = async (notificationId, userId) => {
  return await prisma.notifications.updateMany({
    where: { id: notificationId, user_id: userId },
    data: { is_read: true },
  });
};

export const markAllAsRead = async (userId) => {
  return await prisma.notifications.updateMany({
    where: { user_id: userId, is_read: false },
    data: { is_read: true },
  });
};
