import React, { useState, useEffect, useRef } from 'react';
import { useGetChatroomsQuery, useGetMessagesQuery, useStartDirectChatMutation } from './chatApiSlice';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import { useWebRTC } from '../../hooks/useWebRTC';
import {
  connectSocket, disconnectSocket, joinChatroom, leaveChatroom,
  sendSocketMessage, onNewMessage, offNewMessage, emitTyping, onUserTyping
} from '../../services/socket';
import {
  FiMessageSquare, FiSearch, FiPlus, FiMoreVertical, FiSend,
  FiPaperclip, FiSmile, FiPhone, FiVideo, FiInfo, FiArrowLeft,
  FiCheck, FiPhoneOff, FiMic, FiMicOff, FiVideoOff, FiX
} from 'react-icons/fi';
import { format } from 'date-fns';

const ChatPage = () => {
  const [selectedChatroom, setSelectedChatroom] = useState(null);
  const [messageInput, setMessageInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [conversationTitle, setConversationTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const { username } = useKeycloakAuth();
  const { data: chatrooms, isLoading: loadingChatrooms } = useGetChatroomsQuery();
  const { data: messageHistory, isLoading: loadingMessages } = useGetMessagesQuery(
    selectedChatroom?.id,
    { skip: !selectedChatroom }
  );
  const [startDirectChat] = useStartDirectChatMutation();

  // WebRTC hook for calls
  const {
    localStream,
    remoteStream,
    isCallActive,
    isIncomingCall,
    callType,
    incomingCallData,
    error: callError,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo,
  } = useWebRTC();

  // Initialize socket connection
  useEffect(() => {
    connectSocket();
    return () => disconnectSocket();
  }, []);

  // Load message history
  useEffect(() => {
    if (messageHistory) {
      setMessages(messageHistory);
    }
  }, [messageHistory]);

  // Join chatroom when selected
  useEffect(() => {
    if (selectedChatroom) {
      joinChatroom(selectedChatroom.id);

      const handleNewMessage = (message) => {
        if (message.chatroom_id === selectedChatroom.id) {
          setMessages((prev) => [...prev, message]);
        }
      };

      onNewMessage(handleNewMessage);

      const handleUserTyping = (data) => {
        if (data.chatroomId === selectedChatroom.id && data.username !== username) {
          setIsTyping(true);
          setTimeout(() => setIsTyping(false), 3000);
        }
      };

      onUserTyping(handleUserTyping);

      return () => {
        leaveChatroom(selectedChatroom.id);
        offNewMessage(handleNewMessage);
      };
    }
  }, [selectedChatroom, username]);

  // Set video stream refs
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedChatroom) return;

    const messageContent = messageInput.trim();

    // Optimistic update - add message immediately to UI
    const optimisticMessage = {
      id: `temp-${Date.now()}`,
      content: messageContent,
      sender_id: username,
      chatroom_id: selectedChatroom.id,
      created_at: new Date().toISOString(),
      users: { username: username }
    };
    setMessages((prev) => [...prev, optimisticMessage]);

    // Send via socket
    sendSocketMessage(selectedChatroom.id, messageContent);
    setMessageInput('');
  };

  const handleTyping = () => {
    if (selectedChatroom) {
      emitTyping(selectedChatroom.id);
    }
  };

  const handleStartNewChat = async () => {
    const trimmedTitle = conversationTitle.trim();
    if (!trimmedTitle) return;

    if (trimmedTitle.length < 2) {
      setTitleError('Conversation name must be at least 2 characters');
      return;
    }

    setTitleError('');
    try {
      const result = await startDirectChat(trimmedTitle).unwrap();
      setShowNewChatModal(false);
      setConversationTitle('');
      if (result.chatroom) {
        setSelectedChatroom(result.chatroom);
      }
    } catch (error) {
      console.error('Failed to start chat:', error);
      setTitleError(error.data?.message || 'Failed to create conversation.');
    }
  };

  const filteredChatrooms = chatrooms?.filter(room =>
    room.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.participants?.some(p =>
      p.username?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  ) || [];

  const formatMessageTime = (timestamp) => {
    try {
      return format(new Date(timestamp), 'h:mm a');
    } catch {
      return '';
    }
  };

  const formatMessageDate = (timestamp) => {
    try {
      const date = new Date(timestamp);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      if (date.toDateString() === today.toDateString()) {
        return 'Today';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
      } else {
        return format(date, 'MMM d, yyyy');
      }
    } catch {
      return '';
    }
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatMessageDate(message.created_at);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  return (
    <div className="h-[calc(100vh-6rem)] -m-6 md:-m-8 bg-white flex">
      {/* Chatrooms Sidebar */}
      <div className={`${selectedChatroom ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col border-r border-slate-200`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-slate-900">Messages</h1>
            <button
              onClick={() => setShowNewChatModal(true)}
              className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <FiPlus size={18} />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-100 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>

        {/* Chatrooms List */}
        <div className="flex-1 overflow-y-auto">
          {loadingChatrooms ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 animate-pulse">
                  <div className="w-12 h-12 bg-slate-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredChatrooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center p-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-3">
                <FiMessageSquare size={24} />
              </div>
              <p className="text-slate-600 font-medium">No conversations yet</p>
              <p className="text-slate-400 text-sm mt-1">Start a new chat to begin messaging</p>
            </div>
          ) : (
            filteredChatrooms.map((room) => (
              <div
                key={room.id}
                onClick={() => setSelectedChatroom(room)}
                className={`flex items-center gap-3 p-3 mx-2 my-1 rounded-xl cursor-pointer transition ${selectedChatroom?.id === room.id
                  ? 'bg-blue-50 border border-blue-200'
                  : 'hover:bg-slate-50 border border-transparent'
                  }`}
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {room.title?.charAt(0).toUpperCase() ||
                    room.participants?.find(p => p.username !== username)?.username?.charAt(0).toUpperCase() ||
                    '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-slate-900 truncate">
                      {room.title || room.participants?.find(p => p.username !== username)?.username || 'Unknown'}
                    </h3>
                    {room.last_message_at && (
                      <span className="text-xs text-slate-400">
                        {formatMessageTime(room.last_message_at)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 truncate">
                    {room.last_message || 'No messages yet'}
                  </p>
                </div>
                {room.unread_count > 0 && (
                  <span className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                    {room.unread_count}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {selectedChatroom ? (
        <div className="flex-1 flex flex-col w-full">
          {/* Chat Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedChatroom(null)}
                className="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <FiArrowLeft size={20} />
              </button>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                {selectedChatroom.title?.charAt(0).toUpperCase() ||
                  selectedChatroom.participants?.find(p => p.username !== username)?.username?.charAt(0).toUpperCase() ||
                  '?'}
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">
                  {selectedChatroom.title || selectedChatroom.participants?.find(p => p.username !== username)?.username || 'Unknown'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isTyping ? 'typing...' : 'Online'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => startCall(selectedChatroom.id, 'audio')}
                disabled={isCallActive}
                className={`p-2 rounded-lg transition ${isCallActive
                  ? 'text-slate-400 cursor-not-allowed'
                  : 'text-slate-500 hover:bg-slate-100'
                  }`}
                title="Voice call"
              >
                <FiPhone size={18} />
              </button>
              <button
                onClick={() => startCall(selectedChatroom.id, 'video')}
                disabled={isCallActive}
                className={`p-2 rounded-lg transition ${isCallActive
                  ? 'text-slate-400 cursor-not-allowed'
                  : 'text-slate-500 hover:bg-slate-100'
                  }`}
                title="Video call"
              >
                <FiVideo size={18} />
              </button>
              <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition">
                <FiInfo size={18} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {loadingMessages ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl animate-pulse ${i % 2 === 0 ? 'bg-slate-100' : 'bg-blue-100'
                      }`}>
                      <div className="h-4 w-32 bg-slate-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-3">
                  <FiMessageSquare size={24} />
                </div>
                <p className="text-slate-600 font-medium">No messages yet</p>
                <p className="text-slate-400 text-sm">Start the conversation!</p>
              </div>
            ) : (
              Object.entries(groupedMessages).map(([date, dateMessages]) => (
                <div key={date}>
                  <div className="flex items-center justify-center my-4">
                    <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs rounded-full">
                      {date}
                    </span>
                  </div>
                  {dateMessages.map((message, idx) => {
                    const isMe = message.sender_id === username || message.users?.username === username;
                    const showAvatar = !isMe && (idx === 0 || dateMessages[idx - 1]?.users?.username !== message.users?.username);

                    return (
                      <div
                        key={message.id}
                        className={`flex mb-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex items-end gap-2 max-w-[80%] ${isMe ? 'flex-row-reverse' : ''}`}>
                          {!isMe && showAvatar && (
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                              {message.users?.username?.charAt(0).toUpperCase() || '?'}
                            </div>
                          )}
                          {!isMe && !showAvatar && <div className="w-8" />}
                          <div
                            className={`px-4 py-2 rounded-2xl ${isMe
                              ? 'bg-blue-600 text-white rounded-br-md'
                              : 'bg-slate-100 text-slate-700 rounded-bl-md'
                              }`}
                          >
                            <p className="text-sm">{message.content}</p>
                            <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : ''}`}>
                              <span className={`text-xs ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                                {formatMessageTime(message.created_at)}
                              </span>
                              {isMe && (
                                <FiCheck size={12} className="text-blue-200" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200">
            <div className="flex items-center gap-2">
              <button type="button" className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition">
                <FiPaperclip size={20} />
              </button>
              <input
                type="text"
                value={messageInput}
                onChange={(e) => {
                  setMessageInput(e.target.value);
                  handleTyping();
                }}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 bg-slate-100 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <button type="button" className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition">
                <FiSmile size={20} />
              </button>
              <button
                type="submit"
                disabled={!messageInput.trim()}
                className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiSend size={20} />
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-slate-50">
          <div className="text-center">
            <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center text-slate-400 mx-auto mb-4">
              <FiMessageSquare size={36} />
            </div>
            <p className="text-slate-600 font-medium">Select a conversation</p>
            <p className="text-slate-400 text-sm mt-1">Choose a chat from the sidebar to start messaging</p>
          </div>
        </div>
      )}

      {/* Incoming Call Modal */}
      {isIncomingCall && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiPhone size={36} className="text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Incoming Call</h2>
            <p className="text-slate-500 mb-6">
              {incomingCallData?.callerName || 'Someone'} is calling you
            </p>
            <div className="flex gap-4">
              <button
                onClick={rejectCall}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition flex items-center justify-center gap-2"
              >
                <FiX size={20} />
                Decline
              </button>
              <button
                onClick={acceptCall}
                className="flex-1 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition flex items-center justify-center gap-2"
              >
                <FiPhone size={20} />
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Call Overlay */}
      {isCallActive && (
        <div className="fixed inset-0 bg-slate-900 z-50 flex flex-col">
          {/* Call Header */}
          <div className="flex items-center justify-between p-4 bg-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                {selectedChatroom?.title?.charAt(0).toUpperCase() || '?'}
              </div>
              <div>
                <h3 className="text-white font-semibold">
                  {selectedChatroom?.title || 'Call'}
                </h3>
                <p className="text-slate-400 text-xs">
                  {callType === 'video' ? 'Video Call' : 'Voice Call'} • Connected
                </p>
              </div>
            </div>
            <button
              onClick={endCall}
              className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Video Area */}
          <div className="flex-1 relative bg-slate-950 flex items-center justify-center">
            {/* Remote Video (Full Screen) */}
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className={`w-full h-full object-cover ${callType === 'audio' ? 'hidden' : ''}`}
            />

            {/* Audio Only Indicator */}
            {callType === 'audio' && (
              <div className="text-center">
                <div className="w-32 h-32 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiPhone size={48} className="text-white" />
                </div>
                <p className="text-white text-xl font-semibold">Voice Call in Progress</p>
              </div>
            )}

            {/* Local Video (Picture in Picture) */}
            {callType === 'video' && (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="absolute bottom-4 right-4 w-48 h-36 bg-slate-800 rounded-xl object-cover border-2 border-white shadow-lg"
              />
            )}
          </div>

          {/* Call Controls */}
          <div className="p-6 bg-slate-800 flex items-center justify-center gap-6">
            <button
              onClick={toggleMute}
              className="p-4 bg-slate-700 text-white rounded-full hover:bg-slate-600 transition"
              title="Toggle Mute"
            >
              <FiMic size={24} />
            </button>
            {callType === 'video' && (
              <button
                onClick={toggleVideo}
                className="p-4 bg-slate-700 text-white rounded-full hover:bg-slate-600 transition"
                title="Toggle Video"
              >
                <FiVideo size={24} />
              </button>
            )}
            <button
              onClick={endCall}
              className="p-4 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
              title="End Call"
            >
              <FiPhoneOff size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
