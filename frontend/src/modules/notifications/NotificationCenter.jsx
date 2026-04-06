import { useState, useEffect } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import {
    BellIcon,
    CheckCircleIcon,
    XMarkIcon,
    InboxIcon,
    WifiIcon,
    WifiSlashIcon,
} from '@heroicons/react/24/outline';

/**
 * Real-Time Notification Center Component
 * - WebSocket integration for live updates
 * - Browser notifications
 * - Mark as read/unread
 * - Connection status indicator
 */
export const NotificationCenter = ({ children, renderTrigger }) => {
    const [isOpen, setIsOpen] = useState(false);
    const {
        notifications,
        unreadCount,
        isConnected,
        isLoading,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        requestNotificationPermission,
    } = useNotifications();

    // Fetch notifications on mount
    useEffect(() => {
        fetchNotifications(1, 20);
        requestNotificationPermission();
    }, [fetchNotifications, requestNotificationPermission]);

    // Toggle notification panel
    const togglePanel = () => {
        setIsOpen(!isOpen);
        if (!isOpen && notifications.length === 0) {
            fetchNotifications(1, 20);
        }
    };

    // Handle mark as read
    const handleMarkAsRead = async (notificationId) => {
        const success = await markAsRead(notificationId);
        if (success) {
            // Optional: Show success toast
        }
    };

    // Handle mark all as read
    const handleMarkAllAsRead = async () => {
        const success = await markAllAsRead();
        if (success) {
            // Optional: Show success toast
        }
    };

    // Format time ago
    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
        return date.toLocaleDateString();
    };

    // Get notification icon based on type
    const getNotificationIcon = (type) => {
        const icons = {
            job_match: '💼',
            recommendation: '🎯',
            system: '⚙️',
            message: '💬',
            application: '📝',
            default: '🔔',
        };
        return icons[type] || icons.default;
    };

    // Get notification color based on type
    const getNotificationColor = (type) => {
        const colors = {
            job_match: 'border-blue-500 bg-blue-50',
            recommendation: 'border-green-500 bg-green-50',
            system: 'border-gray-500 bg-gray-50',
            message: 'border-purple-500 bg-purple-50',
            application: 'border-orange-500 bg-orange-50',
            default: 'border-slate-500 bg-slate-50',
        };
        return colors[type] || colors.default;
    };

    return (
        <div className="relative">
            {/* Trigger Button */}
            {renderTrigger ? (
                renderTrigger({
                    unreadCount,
                    isOpen,
                    togglePanel,
                    isConnected,
                })
            ) : (
                <button
                    onClick={togglePanel}
                    className="relative p-2 text-slate-600 hover:text-slate-900 transition-colors"
                >
                    <BellIcon className="h-6 w-6" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                    {/* Connection Status */}
                    <span
                        className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white ${isConnected ? 'bg-green-500' : 'bg-red-500'
                            }`}
                        title={isConnected ? 'Connected' : 'Disconnected'}
                    />
                </button>
            )}

            {/* Notification Panel */}
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Panel */}
                    <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 max-h-[600px] flex flex-col">
                        {/* Header */}
                        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <BellIcon className="h-5 w-5 text-slate-600" />
                                <h3 className="font-semibold text-slate-900">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {/* Connection Status */}
                                {isConnected ? (
                                    <WifiIcon className="h-4 w-4 text-green-500" title="Connected" />
                                ) : (
                                    <WifiSlashIcon className="h-4 w-4 text-red-500" title="Disconnected" />
                                )}
                                {unreadCount > 0 && (
                                    <button
                                        onClick={handleMarkAllAsRead}
                                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                                    >
                                        Mark all read
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="text-slate-400 hover:text-slate-600"
                                >
                                    <XMarkIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        {/* Notifications List */}
                        <div className="flex-1 overflow-y-auto">
                            {isLoading ? (
                                <div className="p-4 space-y-3">
                                    {[...Array(5)].map((_, i) => (
                                        <div key={i} className="animate-pulse flex gap-3">
                                            <div className="h-10 w-10 bg-slate-200 rounded-full" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-4 bg-slate-200 rounded w-3/4" />
                                                <div className="h-3 bg-slate-200 rounded w-1/2" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="p-8 text-center">
                                    <InboxIcon className="h-16 w-16 mx-auto text-slate-300 mb-3" />
                                    <p className="text-slate-500 font-medium">No notifications</p>
                                    <p className="text-sm text-slate-400 mt-1">
                                        We'll notify you when something arrives
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer border-l-4 ${!notification.is_read
                                                    ? getNotificationColor(notification.type)
                                                    : 'border-l-transparent'
                                                }`}
                                            onClick={() => handleMarkAsRead(notification.id)}
                                        >
                                            <div className="flex gap-3">
                                                {/* Icon */}
                                                <div className="flex-shrink-0">
                                                    <span className="text-2xl">
                                                        {getNotificationIcon(notification.type)}
                                                    </span>
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <p
                                                            className={`text-sm ${!notification.is_read
                                                                    ? 'font-semibold text-slate-900'
                                                                    : 'font-medium text-slate-700'
                                                                }`}
                                                        >
                                                            {notification.title}
                                                        </p>
                                                        {!notification.is_read && (
                                                            <span className="flex-shrink-0 h-2 w-2 bg-blue-500 rounded-full mt-1.5" />
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-xs text-slate-400 mt-2">
                                                        {formatTimeAgo(notification.created_at)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {notifications.length > 0 && (
                            <div className="p-3 border-t border-slate-200">
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        // Navigate to full notifications page
                                        window.location.href = '/notifications';
                                    }}
                                    className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium py-2"
                                >
                                    View all notifications
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationCenter;
