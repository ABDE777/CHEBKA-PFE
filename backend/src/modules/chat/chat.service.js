import * as chatRepo from './chat.repository.js';
import * as notificationService from '../notifications/notification.service.js';

export const createDirectChat = async (creatorId, title) => {
  try {
    // Create chatroom with the provided title
    const chatroom = await chatRepo.createChatroom({
      room_type: 'project',
      title: title,
      created_by: creatorId,
    });

    // Add creator as member
    await chatRepo.addMemberToChatroom(chatroom.id, creatorId);

    // Return chatroom with members
    return await chatRepo.getUserChatrooms(creatorId).then(rooms => 
      rooms.find(r => r.id === chatroom.id)
    );
  } catch (error) {
    console.error('Error creating direct chat:', error);
    throw new Error('Failed to create direct chat: ' + error.message);
  }
};

export const getChatroomsForUser = async (userId) => {
  try {
    return await chatRepo.getUserChatrooms(userId);
  } catch (error) {
    console.error('Error getting chatrooms:', error);
    return [];
  }
};

export const getHistory = async (chatroomId, limit, cursor) => {
  try {
    return await chatRepo.getChatHistory(chatroomId, limit, cursor);
  } catch (error) {
    console.error('Error getting chat history:', error);
    return [];
  }
};

export const persistAndBroadcastMessage = async (io, chatroomId, senderId, content) => {
  try {
    console.log('Saving message:', { chatroomId, senderId, content: content?.substring(0, 50) });
    
    const message = await chatRepo.saveMessage(chatroomId, senderId, content);
    console.log('Message saved successfully:', message.id);

    // Broadcast to room
    io.to(`room:${chatroomId}`).emit('chat:message', message);

    // Get all chatroom members to notify offline users
    try {
      const members = await chatRepo.getUserChatrooms(senderId);
      const chatroom = members.find(c => c.id === chatroomId);
      if (chatroom?.chatroom_members) {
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
    } catch (notifyError) {
      console.error('Error sending notifications:', notifyError);
      // Don't fail if notifications fail
    }

    return message;
  } catch (error) {
    console.error('Error in persistAndBroadcastMessage:', error);
    throw error;
  }
};
