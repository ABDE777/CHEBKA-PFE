import { apiSlice } from '../../store/apiSlice';

export const chatApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/v1/chat - Get all chatrooms for current user
    getChatrooms: builder.query({
      query: () => '/chat',
      providesTags: ['Chatroom'],
    }),

    // GET /api/v1/chat/:chatroomId/messages - Get message history
    getMessages: builder.query({
      query: (chatroomId) => `/chat/${chatroomId}/messages`,
      providesTags: (result, error, chatroomId) => [{ type: 'Message', id: chatroomId }],
    }),

    // POST /api/v1/chat/direct - Start direct conversation
    startDirectChat: builder.mutation({
      query: (participantId) => ({
        url: '/chat/direct',
        method: 'POST',
        body: { participantId },
      }),
      invalidatesTags: ['Chatroom'],
    }),

    // POST /api/v1/chat/:chatroomId/messages - Send message (via REST fallback)
    sendMessage: builder.mutation({
      query: ({ chatroomId, content, messageType = 'text' }) => ({
        url: `/chat/${chatroomId}/messages`,
        method: 'POST',
        body: { content, messageType },
      }),
      invalidatesTags: (result, error, { chatroomId }) => [{ type: 'Message', id: chatroomId }],
    }),
  }),
});

export const {
  useGetChatroomsQuery,
  useGetMessagesQuery,
  useStartDirectChatMutation,
  useSendMessageMutation,
} = chatApiSlice;
