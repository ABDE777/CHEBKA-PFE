// Auto-generated controller stub for notifications
const getNotifications = async (req, res, next) => {
    res.status(200).json({ message: 'Notifications endpoint' });
};

const readNotification = async (req, res, next) => {
    res.status(200).json({ message: 'Notification marked as read' });
};

module.exports = { getNotifications, readNotification };
