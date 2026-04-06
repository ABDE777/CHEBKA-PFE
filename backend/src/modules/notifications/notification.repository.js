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
