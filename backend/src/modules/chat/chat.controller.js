import * as chatService from './chat.service.js';
import { syncUserWithDb } from '../users/user.service.js';

export const getChatrooms = async (req, res) => {
  try {
    console.log('Fetching chatrooms for user:', req.user?.sub);
    const user = await syncUserWithDb(req.user);
    console.log('User ID from DB:', user.id);
    const chatrooms = await chatService.getChatroomsForUser(user.id);
    console.log('Fetched chatrooms:', chatrooms.length);
    res.json(chatrooms);
  } catch (error) {
    console.error('Error fetching chatrooms:', error);
    res.status(500).json({ message: 'Error fetching chatrooms: ' + error.message });
  }
};

export const getMessages = async (req, res) => {
  const { chatroomId } = req.params;
  const { limit = 30, cursor } = req.query;
  try {
    console.log('Fetching messages for chatroom:', chatroomId);
    const messages = await chatService.getHistory(chatroomId, parseInt(limit), cursor);
    console.log('Fetched messages:', messages.length);
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Error fetching messages: ' + error.message });
  }
};

export const startDirectChat = async (req, res) => {
  const { title } = req.body;
  try {
    console.log('Starting direct chat with title:', title);
    
    if (!title || title.length < 2) {
      return res.status(400).json({ message: 'Conversation title must be at least 2 characters' });
    }
    
    const user = await syncUserWithDb(req.user);
    console.log('Current user ID:', user.id);
    
    const chatroom = await chatService.createDirectChat(user.id, title);
    res.status(201).json(chatroom);
  } catch (error) {
    console.error('Error creating direct chat:', error);
    res.status(500).json({ message: 'Error creating direct chat: ' + error.message });
  }
};
