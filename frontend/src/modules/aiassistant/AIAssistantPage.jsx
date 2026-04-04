import React, { useState, useRef, useEffect } from 'react';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import {
  FiSend, FiPaperclip, FiUser, FiTrash2, FiPlus,
  FiSearch, FiFileText, FiCpu, FiBook, FiHelpCircle,
  FiMessageSquare, FiClock, FiStar, FiSettings
} from 'react-icons/fi';

const AIAssistantPage = () => {
  const { user } = useKeycloakAuth();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I am your AI assistant. I can help you with:\n\n• Answering questions about your documents\n• Finding relevant information in your knowledge base\n• Summarizing content\n• Providing insights and recommendations\n\nHow can I assist you today?',
      timestamp: new Date().toISOString(),
      sources: []
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [showDocumentSelector, setShowDocumentSelector] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { id: 1, title: 'Project requirements analysis', date: '2024-01-15' },
    { id: 2, title: 'CV review feedback', date: '2024-01-14' },
    { id: 3, title: 'Company policy questions', date: '2024-01-13' }
  ]);
  const messagesEndRef = useRef(null);

  // Mock documents - would come from API
  const availableDocuments = [
    { id: 1, name: 'Project Proposal.pdf', type: 'pdf', size: '2.4 MB', date: '2024-01-10' },
    { id: 2, name: 'Technical Documentation.pdf', type: 'pdf', size: '5.1 MB', date: '2024-01-08' },
    { id: 3, name: 'Meeting Notes - Q1.docx', type: 'docx', size: '1.2 MB', date: '2024-01-05' },
    { id: 4, name: 'Research Paper.pdf', type: 'pdf', size: '8.7 MB', date: '2024-01-03' },
    { id: 5, name: 'Company Handbook.pdf', type: 'pdf', size: '3.2 MB', date: '2023-12-20' },
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    // Simulate AI response - would call backend RAG API
    setTimeout(() => {
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: generateAIResponse(inputMessage),
        timestamp: new Date().toISOString(),
        sources: selectedDocuments.length > 0
          ? selectedDocuments.map(id => availableDocuments.find(d => d.id === id)).filter(Boolean)
          : [availableDocuments[0], availableDocuments[2]] // Mock sources
      };
      setMessages(prev => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1500);
  };

  const generateAIResponse = (input) => {
    const responses = [
      `Based on your documents, I found relevant information about "${input}". The project proposal mentions similar requirements on page 12, and the technical documentation provides implementation details in section 3.2.`,
      `I've analyzed your query about "${input}". According to the meeting notes from Q1, this topic was discussed with the following action items assigned...`,
      `Looking at your document library, I can provide insights on "${input}". The research paper contains detailed analysis, and here are the key findings...`,
      `Regarding "${input}", I found multiple references in your documents. The company handbook provides policy guidance, and the technical docs include implementation examples.`,
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const toggleDocument = (docId) => {
    setSelectedDocuments(prev =>
      prev.includes(docId)
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Hello! I am your AI assistant. How can I help you today?',
        timestamp: new Date().toISOString(),
        sources: []
      }
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Chat History & Documents */}
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col">
        {/* New Chat Button */}
        <div className="p-4 border-b border-slate-200">
          <button
            onClick={clearChat}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <FiPlus size={18} />
            New Conversation
          </button>
        </div>

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <FiClock size={14} />
            Recent Conversations
          </h3>
          <div className="space-y-2">
            {chatHistory.map(chat => (
              <button
                key={chat.id}
                className="w-full text-left p-3 rounded-lg hover:bg-slate-50 transition group"
              >
                <div className="flex items-start gap-3">
                  <FiMessageSquare size={16} className="text-slate-400 mt-0.5 group-hover:text-blue-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{chat.title}</p>
                    <p className="text-xs text-slate-400">{chat.date}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Quick Actions */}
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 mt-6 flex items-center gap-2">
            <FiStar size={14} />
            Quick Actions
          </h3>
          <div className="space-y-2">
            <button className="w-full text-left p-3 rounded-lg hover:bg-slate-50 transition flex items-center gap-2 text-sm text-slate-600">
              <FiBook size={16} />
              Summarize Document
            </button>
            <button className="w-full text-left p-3 rounded-lg hover:bg-slate-50 transition flex items-center gap-2 text-sm text-slate-600">
              <FiSearch size={16} />
              Find Information
            </button>
            <button className="w-full text-left p-3 rounded-lg hover:bg-slate-50 transition flex items-center gap-2 text-sm text-slate-600">
              <FiHelpCircle size={16} />
              Ask for Help
            </button>
          </div>
        </div>

        {/* Settings */}
        <div className="p-4 border-t border-slate-200">
          <button className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition">
            <FiSettings size={16} />
            Assistant Settings
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <FiCpu size={20} className="text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-slate-900">AI Assistant</h1>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                Powered by RAG
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Document Selector Toggle */}
            <button
              onClick={() => setShowDocumentSelector(!showDocumentSelector)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition ${selectedDocuments.length > 0
                ? 'bg-blue-100 text-blue-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              <FiFileText size={18} />
              <span className="text-sm font-medium">
                {selectedDocuments.length > 0 ? `${selectedDocuments.length} docs` : 'Select Docs'}
              </span>
            </button>

            <button
              onClick={clearChat}
              className="p-2 text-slate-400 hover:text-red-500 transition"
              title="Clear conversation"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        </div>

        {/* Document Selector Panel */}
        {showDocumentSelector && (
          <div className="bg-slate-50 border-b border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-slate-700">Select documents to reference:</h3>
              <button
                onClick={() => setSelectedDocuments([])}
                className="text-xs text-slate-500 hover:text-slate-700"
              >
                Clear selection
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {availableDocuments.map(doc => (
                <button
                  key={doc.id}
                  onClick={() => toggleDocument(doc.id)}
                  className={`p-3 rounded-lg border-2 text-left transition ${selectedDocuments.includes(doc.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                >
                  <div className="flex items-start gap-3">
                    <FiFileText size={20} className="text-slate-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.size} • {doc.type}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${message.role === 'assistant'
                ? 'bg-gradient-to-br from-purple-500 to-indigo-600'
                : 'bg-gradient-to-br from-blue-500 to-cyan-500'
                }`}>
                {message.role === 'assistant' ? (
                  <FiCpu size={20} className="text-white" />
                ) : (
                  <FiUser size={20} className="text-white" />
                )}
              </div>

              {/* Message Content */}
              <div className={`flex-1 max-w-3xl ${message.role === 'user' ? 'text-right' : ''}`}>
                <div className={`inline-block p-4 rounded-2xl ${message.role === 'assistant'
                  ? 'bg-white border border-slate-200 shadow-sm'
                  : 'bg-blue-600 text-white'
                  }`}>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                </div>

                {/* Sources */}
                {message.sources && message.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.sources.map((source, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-full"
                      >
                        <FiFileText size={12} />
                        {source.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Timestamp */}
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                <FiCpu size={20} className="text-white" />
              </div>
              <div className="flex-1 max-w-3xl">
                <div className="inline-block p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 text-slate-500">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-sm ml-2">Searching documents...</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white border-t border-slate-200">
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about your documents..."
                className="w-full p-4 pr-14 bg-slate-100 border-0 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-slate-700 placeholder-slate-400"
                rows={3}
                disabled={isLoading}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isLoading}
                className="absolute right-3 bottom-3 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiSend size={20} />
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">
              AI responses are based on your uploaded documents and knowledge base
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
