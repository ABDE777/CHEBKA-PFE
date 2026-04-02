// Auto-generated service stub for notifications
const sendNotification = async (userId, type, title, message, relatedEntity = null) => {
    // 1. Save to database via repository
    // 2. Emit WebSocket event to the user's active session
    throw new Error('Not implemented');
};

const getUserNotifications = async (userId) => {
    throw new Error('Not implemented');
};

const readNotification = async (notificationId, userId) => {
    throw new Error('Not implemented');
};

module.exports = { sendNotification, getUserNotifications, readNotification };
