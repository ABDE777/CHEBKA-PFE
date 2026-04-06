/**
 * Notification Event Emitter
 * Simplifies sending notifications across the application
 */

import { sendNotification, sendBatchNotifications } from './notification.service.js';

/**
 * Emit notification events from anywhere in the application
 */
export const emitNotification = async (event, data) => {
    const eventHandlers = {
        // Project events
        'project.invited': async (data) => {
            await sendNotification(data.userId, 'project_invite', {
                projectName: data.projectName,
                inviterName: data.inviterName,
            }, {
                relatedEntityType: 'project',
                relatedEntityId: data.projectId,
            });
        },

        'project.started': async (data) => {
            await sendNotification(data.userId, 'project_invite', {
                projectName: data.projectName,
                inviterName: 'System',
            }, {
                relatedEntityType: 'project',
                relatedEntityId: data.projectId,
            });
        },

        // Job events
        'job.new_matches': async (data) => {
            await sendNotification(data.userId, 'job_match', {
                count: data.count,
            });
        },

        'job.application_status': async (data) => {
            await sendNotification(data.userId, 'application_status', {
                jobTitle: data.jobTitle,
                status: data.status,
            }, {
                relatedEntityType: 'job_application',
                relatedEntityId: data.applicationId,
            });
        },

        // Document events
        'document.processed': async (data) => {
            await sendNotification(data.userId, 'document_processed', {
                filename: data.filename,
            }, {
                relatedEntityType: 'document',
                relatedEntityId: data.documentId,
            });
        },

        'document.failed': async (data) => {
            await sendNotification(data.userId, 'document_processed', {
                filename: data.filename,
                error: data.error,
            }, {
                relatedEntityType: 'document',
                relatedEntityId: data.documentId,
            });
        },

        // Message events
        'message.received': async (data) => {
            await sendNotification(data.userId, 'message_received', {
                senderName: data.senderName,
                chatroomName: data.chatroomName,
            }, {
                relatedEntityType: 'message',
                relatedEntityId: data.messageId,
            });
        },

        // Profile events
        'profile.milestone': async (data) => {
            await sendNotification(data.userId, 'profile_milestone', {
                completeness: data.completeness,
            });
        },

        // System events
        'system.maintenance': async (data) => {
            await sendNotification(data.userId, 'profile_milestone', {
                completeness: 0,
            });
        },
    };

    const handler = eventHandlers[event];
    if (!handler) {
        console.error(`No handler for notification event: ${event}`);
        return null;
    }

    try {
        return await handler(data);
    } catch (error) {
        console.error(`Failed to emit notification event: ${event}`, error);
        return null;
    }
};

/**
 * Emit batch notifications
 */
export const emitBatchNotification = async (event, userIds, data) => {
    const templates = {
        'project.invited': 'project_invite',
        'job.new_matches': 'job_match',
        'document.processed': 'document_processed',
        'message.received': 'message_received',
    };

    const template = templates[event];
    if (!template) {
        console.error(`No batch template for event: ${event}`);
        return [];
    }

    return await sendBatchNotifications(userIds, template, data);
};

export default emitNotification;
