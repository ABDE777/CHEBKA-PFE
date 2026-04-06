/**
 * WebSocket Service for Real-Time Notifications
 * Handles connection, events, and reconnection
 */

import { io } from 'socket.io-client';

class NotificationSocketService {
    constructor() {
        this.socket = null;
        this.listeners = [];
        this.isConnected = false;
    }

    /**
     * Initialize WebSocket connection
     */
    connect(token) {
        if (this.socket?.connected) {
            console.log('[WebSocket] Already connected');
            return;
        }

        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

        this.socket = io(API_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        // Connection events
        this.socket.on('connect', () => {
            console.log('[WebSocket] Connected:', this.socket.id);
            this.isConnected = true;
        });

        this.socket.on('disconnect', () => {
            console.log('[WebSocket] Disconnected');
            this.isConnected = false;
        });

        this.socket.on('connect_error', (error) => {
            console.error('[WebSocket] Connection error:', error.message);
            this.isConnected = false;
        });

        // Notification events
        this.socket.on('notification:new', (notification) => {
            console.log('[WebSocket] New notification:', notification);
            this.notifyListeners('notification:new', notification);

            // Show browser notification
            this.showBrowserNotification(notification);
        });

        this.socket.on('notification:read', (data) => {
            console.log('[WebSocket] Notification read:', data);
            this.notifyListeners('notification:read', data);
        });

        this.socket.on('notification:read-all', () => {
            console.log('[WebSocket] All notifications read');
            this.notifyListeners('notification:read-all');
        });
    }

    /**
     * Disconnect WebSocket
     */
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
            console.log('[WebSocket] Disconnected manually');
        }
    }

    /**
     * Register event listener
     */
    on(event, callback) {
        this.listeners.push({ event, callback });
    }

    /**
     * Remove event listener
     */
    off(event, callback) {
        this.listeners = this.listeners.filter(
            (l) => !(l.event === event && l.callback === callback)
        );
    }

    /**
     * Notify all listeners
     */
    notifyListeners(event, data) {
        this.listeners
            .filter((l) => l.event === event)
            .forEach((l) => l.callback(data));
    }

    /**
     * Show browser notification
     */
    showBrowserNotification(notification) {
        if (!('Notification' in window)) {
            console.log('[WebSocket] Browser notifications not supported');
            return;
        }

        if (Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.svg',
                badge: '/favicon.svg',
                tag: notification.id,
                requireInteraction: false,
            });
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then((permission) => {
                if (permission === 'granted') {
                    this.showBrowserNotification(notification);
                }
            });
        }
    }

    /**
     * Get connection status
     */
    getConnectionStatus() {
        return {
            isConnected: this.isConnected,
            socketId: this.socket?.id,
        };
    }
}

// Singleton instance
const notificationSocket = new NotificationSocketService();

export default notificationSocket;
