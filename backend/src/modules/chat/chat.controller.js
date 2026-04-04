import * as chatService from './chat.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const getChatrooms = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const chatrooms = await chatService.getChatroomsForUser(user.id);
    res.json(chatrooms);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching chatrooms' });
  }
};

export const getMessages = async (req, res) => {
  const { chatroomId } = req.params;
  const { limit = 30, cursor } = req.query;
  try {
    const messages = await chatService.getHistory(chatroomId, parseInt(limit), cursor);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching messages' });
  }
};

export const startDirectChat = async (req, res) => {
  const { targetUserId } = req.body;
  try {
    const user = await syncUserWithDb(req.user);
    const chatroom = await chatService.createDirectChat(user.id, targetUserId);
    res.status(201).json(chatroom);
  } catch (error) {
    res.status(500).json({ message: 'Error creating direct chat' });
  }
};
