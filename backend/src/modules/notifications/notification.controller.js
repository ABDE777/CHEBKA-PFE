import * as notificationService from '../notifications/notification.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const getNotifications = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const notifications = await notificationService.getUserNotifications(user.id);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notifications' });
  }
};

export const markRead = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await syncUserWithDb(req.user);
    await notificationService.readNotification(id, user.id);
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating notification' });
  }
};

export const markAllRead = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    await notificationService.readAllNotifications(user.id);
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating notifications' });
  }
};
