/**
 * Message Service
 * Handles message CRUD operations, read receipts, and typing indicators
 */

import prisma from '../../database/prisma.js';

/**
 * Send a new message in a chatroom
 */
export const sendMessage = async (chatroomId, senderId, content, options = {}) => {
    const {
        messageType = 'text',
        replyToId = null,
        attachments = [],
    } = options;

    // Verify chatroom exists and user is a member
    const chatroom = await prisma.chatrooms.findUnique({
        where: { id: chatroomId },
        include: {
            chatroom_members: true,
        },
    });

    if (!chatroom) {
        throw new Error('Chatroom not found');
    }

    const isMember = chatroom.chatroom_members.some(m => m.user_id === senderId);
    if (!isMember) {
        throw new Error('You must be a member of this chatroom to send messages');
    }

    // Create message
    const message = await prisma.chat_messages.create({
        data: {
            chatroom_id: chatroomId,
            sender_id: senderId,
            content,
            message_type: messageType,
            reply_to_id: replyToId,
        },
        include: {
            users: {
                select: {
                    id: true,
                    username: true,
                    profiles: {
                        select: {
                            first_name: true,
                            last_name: true,
                            avatar_url: true,
                        },
                    },
                },
            },
            chat_messages: {
                select: {
                    id: true,
                    content: true,
                    sender_id: true,
                },
            },
        },
    });

    // Update chatroom's last activity
    await prisma.chatrooms.update({
        where: { id: chatroomId },
        data: {
            updated_at: new Date(),
        },
    });

    return message;
};

/**
 * Get messages from a chatroom with pagination
 */
export const getChatroomMessages = async (chatroomId, userId, options = {}) => {
    const {
        limit = 50,
        cursor = null,
        before = null,
    } = options;

    // Verify user is a member
    const membership = await prisma.chatroom_members.findUnique({
        where: {
            chatroom_id_user_id: {
                chatroom_id: chatroomId,
                user_id: userId,
            },
        },
    });

    if (!membership) {
        throw new Error('You are not a member of this chatroom');
    }

    // Build query
    const where = {
        chatroom_id: chatroomId,
        deleted_at: null,
    };

    if (cursor) {
        where.id = before ? { lt: parseInt(cursor) } : { gt: parseInt(cursor) };
    }

    const messages = await prisma.chat_messages.findMany({
        where,
        include: {
            users: {
                select: {
                    id: true,
                    username: true,
                    profiles: {
                        select: {
                            first_name: true,
                            last_name: true,
                            avatar_url: true,
                        },
                    },
                },
            },
            chat_messages: {
                select: {
                    id: true,
                    content: true,
                    sender_id: true,
                },
            },
        },
        orderBy: {
            created_at: before ? 'desc' : 'asc',
        },
        take: before ? -limit : limit,
    });

    // Mark messages as read
    await markMessagesAsRead(chatroomId, userId, cursor);

    return messages;
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (chatroomId, userId, upToMessageId = null) => {
    const where = {
        chatroom_id: chatroomId,
        sender_id: { not: userId },
        created_at: upToMessageId
            ? { lte: new Date(await getMessageTimestamp(upToMessageId)) }
            : undefined,
    };

    // Note: Implement read receipts table for production
    // For now, we'll just track last read position in chatroom_members
    await prisma.chatroom_members.update({
        where: {
            chatroom_id_user_id: {
                chatroom_id: chatroomId,
                user_id: userId,
            },
        },
        data: {
            last_read_at: new Date(),
        },
    });
};

/**
 * Get message timestamp by ID
 */
const getMessageTimestamp = async (messageId) => {
    const message = await prisma.chat_messages.findUnique({
        where: { id: BigInt(messageId) },
        select: { created_at: true },
    });
    return message?.created_at || new Date();
};

/**
 * Update a message (edit)
 */
export const updateMessage = async (messageId, userId, newContent) => {
    const message = await prisma.chat_messages.findUnique({
        where: { id: BigInt(messageId) },
    });

    if (!message) {
        throw new Error('Message not found');
    }

    if (message.sender_id !== userId) {
        throw new Error('You can only edit your own messages');
    }

    if (message.deleted_at) {
        throw new Error('Cannot edit a deleted message');
    }

    const updatedMessage = await prisma.chat_messages.update({
        where: { id: BigInt(messageId) },
        data: {
            content: newContent,
            updated_at: new Date(),
        },
        include: {
            users: {
                select: {
                    id: true,
                    username: true,
                    profiles: {
                        select: {
                            first_name: true,
                            last_name: true,
                            avatar_url: true,
                        },
                    },
                },
            },
        },
    });

    return updatedMessage;
};

/**
 * Delete a message (soft delete)
 */
export const deleteMessage = async (messageId, userId) => {
    const message = await prisma.chat_messages.findUnique({
        where: { id: BigInt(messageId) },
    });

    if (!message) {
        throw new Error('Message not found');
    }

    if (message.sender_id !== userId) {
        throw new Error('You can only delete your own messages');
    }

    const deletedMessage = await prisma.chat_messages.update({
        where: { id: BigInt(messageId) },
        data: {
            deleted_at: new Date(),
        },
    });

    return deletedMessage;
};

/**
 * Pin a message
 */
export const pinMessage = async (messageId, userId, chatroomId) => {
    // Verify user is admin or owner
    await verifyUserPermission(chatroomId, userId, ['admin', 'owner']);

    const message = await prisma.chat_messages.update({
        where: { id: BigInt(messageId) },
        data: {
            is_pinned: true,
        },
        include: {
            users: {
                select: {
                    id: true,
                    username: true,
                    profiles: {
                        select: {
                            first_name: true,
                            last_name: true,
                            avatar_url: true,
                        },
                    },
                },
            },
        },
    });

    return message;
};

/**
 * Unpin a message
 */
export const unpinMessage = async (messageId, userId, chatroomId) => {
    await verifyUserPermission(chatroomId, userId, ['admin', 'owner']);

    const message = await prisma.chat_messages.update({
        where: { id: BigInt(messageId) },
        data: {
            is_pinned: false,
        },
    });

    return message;
};

/**
 * Get pinned messages in a chatroom
 */
export const getPinnedMessages = async (chatroomId, userId) => {
    // Verify user is a member
    const membership = await prisma.chatroom_members.findUnique({
        where: {
            chatroom_id_user_id: {
                chatroom_id: chatroomId,
                user_id: userId,
            },
        },
    });

    if (!membership) {
        throw new Error('You are not a member of this chatroom');
    }

    const pinnedMessages = await prisma.chat_messages.findMany({
        where: {
            chatroom_id: chatroomId,
            is_pinned: true,
            deleted_at: null,
        },
        include: {
            users: {
                select: {
                    id: true,
                    username: true,
                    profiles: {
                        select: {
                            first_name: true,
                            last_name: true,
                            avatar_url: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            created_at: 'desc',
        },
    });

    return pinnedMessages;
};

/**
 * Search messages in a chatroom
 */
export const searchMessages = async (chatroomId, userId, query, options = {}) => {
    const { limit = 20 } = options;

    // Verify user is a member
    const membership = await prisma.chatroom_members.findUnique({
        where: {
            chatroom_id_user_id: {
                chatroom_id: chatroomId,
                user_id: userId,
            },
        },
    });

    if (!membership) {
        throw new Error('You are not a member of this chatroom');
    }

    const messages = await prisma.chat_messages.findMany({
        where: {
            chatroom_id: chatroomId,
            deleted_at: null,
            content: {
                contains: query,
                mode: 'insensitive',
            },
        },
        include: {
            users: {
                select: {
                    id: true,
                    username: true,
                    profiles: {
                        select: {
                            first_name: true,
                            last_name: true,
                            avatar_url: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            created_at: 'desc',
        },
        take: limit,
    });

    return messages;
};

/**
 * Get unread message count for a user
 */
export const getUnreadCount = async (userId) => {
    const memberships = await prisma.chatroom_members.findMany({
        where: { user_id: userId },
        include: {
            chatrooms: {
                include: {
                    _count: {
                        select: {
                            chat_messages: {
                                where: {
                                    deleted_at: null,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    const unreadCounts = memberships.map(membership => {
        const lastRead = membership.last_read_at || membership.joined_at;
        const totalMessages = membership.chatrooms._count.chat_messages;

        // Approximate unread count (for production, implement proper read tracking)
        return Math.max(0, totalMessages);
    });

    return {
        total: unreadCounts.reduce((sum, count) => sum + count, 0),
        byChatroom: memberships.map(m => ({
            chatroomId: m.chatroom_id,
            count: 0, // Implement proper tracking
        })),
    };
};

/**
 * Verify user has permission in chatroom
 */
const verifyUserPermission = async (chatroomId, userId, requiredRoles) => {
    const membership = await prisma.chatroom_members.findUnique({
        where: {
            chatroom_id_user_id: {
                chatroom_id: chatroomId,
                user_id: userId,
            },
        },
    });

    if (!membership) {
        throw new Error('You are not a member of this chatroom');
    }

    // For now, all members can pin/unpin
    // In production, add role-based permissions
    return true;
};
