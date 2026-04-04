import * as chatService from './chat.service.js';
import { syncUserWithDb } from '../users/user.service.js';

// Store active calls: { chatroomId: { callerId, calleeId, callType } }
const activeCalls = new Map();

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

  // ==================== CALL SIGNALING ====================

  // Start a call
  socket.on('call:start', async ({ chatroomId, offer, callType }) => {
    try {
      const caller = await syncUserWithDb(keycloakUser);
      
      // Get chatroom participants
      const chatroom = await chatService.getChatroomById(chatroomId);
      if (!chatroom) {
        socket.emit('call:error', { message: 'Chatroom not found' });
        return;
      }

      // Find other participant (callee)
      const callee = chatroom.chatroom_members?.find(
        (member) => member.user_id !== caller.id
      );

      if (!callee) {
        socket.emit('call:error', { message: 'No other participant in chatroom' });
        return;
      }

      // Store active call
      activeCalls.set(chatroomId, {
        callerId: caller.id,
        calleeId: callee.user_id,
        callType,
      });

      // Notify callee
      io.to(`user:${callee.user_id}`).emit('call:incoming', {
        from: caller.id,
        chatroomId,
        offer,
        callType,
        callerName: caller.username || caller.email,
      });

      // Confirm to caller
      socket.emit('call:initiated', { chatroomId, calleeId: callee.user_id });
    } catch (error) {
      console.error('Error starting call:', error);
      socket.emit('call:error', { message: 'Failed to start call' });
    }
  });

  // Accept a call
  socket.on('call:accept', async ({ to, answer }) => {
    try {
      const callee = await syncUserWithDb(keycloakUser);
      
      // Notify caller
      io.to(`user:${to}`).emit('call:accepted', {
        from: callee.id,
        answer,
      });
    } catch (error) {
      console.error('Error accepting call:', error);
    }
  });

  // Reject a call
  socket.on('call:reject', async ({ to }) => {
    try {
      const callee = await syncUserWithDb(keycloakUser);
      
      // Notify caller
      io.to(`user:${to}`).emit('call:rejected', {
        from: callee.id,
      });

      // Clean up active call
      for (const [chatroomId, call] of activeCalls.entries()) {
        if (call.callerId === to || call.calleeId === to) {
          activeCalls.delete(chatroomId);
          break;
        }
      }
    } catch (error) {
      console.error('Error rejecting call:', error);
    }
  });

  // End a call
  socket.on('call:end', async ({ to }) => {
    try {
      const user = await syncUserWithDb(keycloakUser);
      
      // Notify other party if provided
      if (to) {
        io.to(`user:${to}`).emit('call:ended', {
          from: user.id,
        });
      }

      // Clean up active call
      for (const [chatroomId, call] of activeCalls.entries()) {
        if (call.callerId === user.id || call.calleeId === user.id || 
            call.callerId === to || call.calleeId === to) {
          activeCalls.delete(chatroomId);
          break;
        }
      }
    } catch (error) {
      console.error('Error ending call:', error);
    }
  });

  // Handle ICE candidates
  socket.on('call:ice-candidate', async ({ to, candidate }) => {
    try {
      const user = await syncUserWithDb(keycloakUser);
      
      // Forward ICE candidate to other party
      io.to(`user:${to}`).emit('call:ice-candidate', {
        from: user.id,
        candidate,
      });
    } catch (error) {
      console.error('Error forwarding ICE candidate:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] User disconnected: ${socket.id}`);
    
    // Clean up any active calls for this user
    const userId = keycloakUser?.sub;
    if (userId) {
      for (const [chatroomId, call] of activeCalls.entries()) {
        if (call.callerId === userId || call.calleeId === userId) {
          // Notify other party
          const otherId = call.callerId === userId ? call.calleeId : call.callerId;
          io.to(`user:${otherId}`).emit('call:ended', { reason: 'User disconnected' });
          activeCalls.delete(chatroomId);
        }
      }
    }
  });
};
