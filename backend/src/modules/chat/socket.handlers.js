import * as chatService from './chat.service.js';
import { syncUserWithDb } from '../users/user.service.js';

/**
 * Registers all socket event handlers for a connected client.
 * @param {import('socket.io').Server} io 
 * @param {import('socket.io').Socket} socket 
 */
export const registerChatHandlers = (io, socket) => {
  const keycloakUser = socket.user;

  // Join user's personal notification room
  socket.on('connect', async () => {
    try {
      const user = await syncUserWithDb(keycloakUser);
      socket.join(`user:${user.id}`);
    } catch {}
  });

  // Join a chatroom
  socket.on('room:join', async ({ chatroomId }) => {
    socket.join(`room:${chatroomId}`);
    socket.emit('room:joined', { chatroomId });
  });

  // Leave a chatroom
  socket.on('room:leave', ({ chatroomId }) => {
    socket.leave(`room:${chatroomId}`);
  });

  // Send a message
  socket.on('chat:send', async ({ chatroomId, content }) => {
    try {
      const user = await syncUserWithDb(keycloakUser);
      await chatService.persistAndBroadcastMessage(io, chatroomId, user.id, content);
    } catch (error) {
      socket.emit('chat:error', { message: 'Failed to send message' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] User disconnected: ${socket.id}`);
  });
};
