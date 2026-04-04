import prisma from '../../database/prisma.js';

// ---------- Chatroom Management ----------

export const createChatroom = async (data) => {
  return await prisma.chatrooms.create({
    data,
    include: { chatroom_members: true },
  });
};

export const findDirectChatroom = async (userId1, userId2) => {
  // Find a private chatroom that contains exactly both users
  return await prisma.chatrooms.findFirst({
    where: {
      room_type: 'direct',
      chatroom_members: {
        every: { user_id: { in: [userId1, userId2] } },
      },
    },
    include: {
      chatroom_members: { include: { users: { include: { profiles: true } } } },
    },
  });
};

export const getUserChatrooms = async (userId) => {
  const chatrooms = await prisma.chatrooms.findMany({
    where: {
      chatroom_members: { some: { user_id: userId } },
    },
    include: {
      chatroom_members: { include: { users: { include: { profiles: true } } } },
      chat_messages: {
        orderBy: { created_at: 'desc' },
        take: 1,
      },
    },
    orderBy: { created_at: 'desc' },
  });
  
  // Serialize BigInt ids in chat_messages
  return chatrooms.map(room => ({
    ...room,
    chat_messages: room.chat_messages?.map(m => ({
      ...m,
      id: m.id.toString(),
      reply_to_id: m.reply_to_id?.toString() ?? null
    })) || []
  }));
};

export const addMemberToChatroom = async (chatroomId, userId) => {
  return await prisma.chatroom_members.upsert({
    where: { chatroom_id_user_id: { chatroom_id: chatroomId, user_id: userId } },
    update: {},
    create: { chatroom_id: chatroomId, user_id: userId },
  });
};

// ---------- Message Management ----------

export const saveMessage = async (chatroomId, senderId, content, messageType = 'text') => {
  const message = await prisma.chat_messages.create({
    data: {
      chatroom_id: chatroomId,
      sender_id: senderId,
      content,
      message_type: messageType,
    },
    include: {
      users: { include: { profiles: true } },
    },
  });
  // Convert BigInt id to string for JSON serialization
  return { ...message, id: message.id.toString() };
};

export const getChatHistory = async (chatroomId, limit = 30, cursor = null) => {
  const messages = await prisma.chat_messages.findMany({
    where: {
      chatroom_id: chatroomId,
      deleted_at: null,
      ...(cursor && { id: { lt: BigInt(cursor) } }),
    },
    orderBy: { created_at: 'desc' },
    take: limit,
    include: {
      users: { include: { profiles: true } },
    },
  });
  // Serialize BigInt ids
  return messages.map(m => ({ ...m, id: m.id.toString(), reply_to_id: m.reply_to_id?.toString() ?? null }));
};
