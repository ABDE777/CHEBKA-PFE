import { useEffect, useState, useCallback } from 'react';
import notificationSocket from '../services/notificationSocket';

/**
 * React Hook for Real-Time Notifications
 * Provides notification count, list, and WebSocket connection
 */
export const useNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    /**
     * Fetch notifications from API
     */
    const fetchNotifications = useCallback(async (page = 1, limit = 20) => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `http://localhost:3000/api/v1/notifications?page=${page}&limit=${limit}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) throw new Error('Failed to fetch notifications');

            const data = await response.json();
            setNotifications(data.notifications);
            setUnreadCount(data.notifications.filter((n) => !n.is_read).length);

            return data;
        } catch (error) {
            console.error('Error fetching notifications:', error);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Mark notification as read
     */
    const markAsRead = useCallback(async (notificationId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                `http://localhost:3000/api/v1/notifications/${notificationId}/read`,
                {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) throw new Error('Failed to mark as read');

            // Update local state
            setNotifications((prev) =>
                prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
            );
            setUnreadCount((prev) => Math.max(0, prev - 1));

            return true;
        } catch (error) {
            console.error('Error marking notification as read:', error);
            return false;
        }
    }, []);

    /**
     * Mark all notifications as read
     */
    const markAllAsRead = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(
                'http://localhost:3000/api/v1/notifications/read-all',
                {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) throw new Error('Failed to mark all as read');

            // Update local state
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
            setUnreadCount(0);

            return true;
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            return false;
        }
    }, []);

    /**
     * Initialize WebSocket connection
     */
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Connect to WebSocket
        notificationSocket.connect(token);

        // Listen for new notifications
        notificationSocket.on('notification:new', (notification) => {
            setNotifications((prev) => [notification, ...prev]);
            setUnreadCount((prev) => prev + 1);
        });

        // Listen for read events
        notificationSocket.on('notification:read', (data) => {
            setNotifications((prev) =>
                prev.map((n) => (n.id === data.id ? { ...n, is_read: true } : n))
            );
            setUnreadCount((prev) => Math.max(0, prev - 1));
        });

        // Listen for read-all events
        notificationSocket.on('notification:read-all', () => {
            setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
            setUnreadCount(0);
        });

        // Update connection status
        const updateConnectionStatus = () => {
            const status = notificationSocket.getConnectionStatus();
            setIsConnected(status.isConnected);
        };

        updateConnectionStatus();
        const interval = setInterval(updateConnectionStatus, 5000);

        // Cleanup
        return () => {
            clearInterval(interval);
            notificationSocket.disconnect();
        };
    }, []);

    /**
     * Request browser notification permission
     */
    const requestNotificationPermission = useCallback(async () => {
        if (!('Notification' in window)) {
            console.log('Browser notifications not supported');
            return false;
        }

        if (Notification.permission === 'granted') {
            return true;
        }

        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }, []);

    return {
        notifications,
        unreadCount,
        isConnected,
        isLoading,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        requestNotificationPermission,
    };
};

export default useNotifications;
