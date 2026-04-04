import * as chatRepo from './chat.repository.js';
import * as notificationService from '../notifications/notification.service.js';

export const createDirectChat = async (creatorId, targetUserId) => {
  // Check existing direct chatroom
  const existing = await chatRepo.findDirectChatroom(creatorId, targetUserId);
  if (existing) return existing;

  const chatroom = await chatRepo.createChatroom({
    room_type: 'direct',
    title: 'Direct Message',
    created_by: creatorId,
    chatroom_members: {
      create: [
        { user_id: creatorId },
        { user_id: targetUserId },
      ],
    },
  });

  return chatroom;
};

export const getChatroomsForUser = async (userId) => {
  return await chatRepo.getUserChatrooms(userId);
};

export const getHistory = async (chatroomId, limit, cursor) => {
  return await chatRepo.getChatHistory(chatroomId, limit, cursor);
};

export const persistAndBroadcastMessage = async (io, chatroomId, senderId, content) => {
  const message = await chatRepo.saveMessage(chatroomId, senderId, content);

  // Broadcast to room
  io.to(`room:${chatroomId}`).emit('chat:message', message);

  // Get all chatroom members to notify offline users
  const members = await chatRepo.getUserChatrooms(senderId);
  const chatroom = members.find(c => c.id === chatroomId);
  if (chatroom) {
    for (const member of chatroom.chatroom_members) {
      if (member.user_id !== senderId) {
        await notificationService.sendNotification(
          member.user_id,
          'new_message',
          'Nouveau message',
          `Vous avez reçu un nouveau message`,
          { type: 'chatroom', id: chatroomId }
        );
      }
    }
  }

  return message;
};
