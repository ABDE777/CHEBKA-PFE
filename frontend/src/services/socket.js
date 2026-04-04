import { io } from 'socket.io-client';
import { getToken } from '../config/keycloak';

let socket = null;

export const connectSocket = () => {
  if (socket?.connected) return socket;

  const token = getToken();
  
  socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000', {
    auth: {
      token: token,
    },
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinChatroom = (chatroomId) => {
  if (socket?.connected) {
    socket.emit('join_chatroom', chatroomId);
  }
};

export const leaveChatroom = (chatroomId) => {
  if (socket?.connected) {
    socket.emit('leave_chatroom', chatroomId);
  }
};

export const sendSocketMessage = (chatroomId, content, messageType = 'text') => {
  if (socket?.connected) {
    socket.emit('send_message', {
      chatroomId,
      content,
      messageType,
    });
  }
};

export const onNewMessage = (callback) => {
  if (!socket) return;
  socket.on('new_message', callback);
};

export const offNewMessage = (callback) => {
  if (!socket) return;
  socket.off('new_message', callback);
};

export const onUserTyping = (callback) => {
  if (!socket) return;
  socket.on('user_typing', callback);
};

export const emitTyping = (chatroomId) => {
  if (socket?.connected) {
    socket.emit('typing', { chatroomId });
  }
};

export const getSocket = () => socket;

export default {
  connect: connectSocket,
  disconnect: disconnectSocket,
  joinChatroom,
  leaveChatroom,
  sendMessage: sendSocketMessage,
  onNewMessage,
  offNewMessage,
  onUserTyping,
  emitTyping,
  getSocket,
};
