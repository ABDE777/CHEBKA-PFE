import React, { useState, useRef, useEffect } from 'react';
import { useGetMyDocumentsQuery, useUploadDocumentMutation, useRunOcrProcessMutation } from '../documents/documentApiSlice';
import keycloak from '../../config/keycloak';
import { FiUploadCloud, FiFileText, FiCpu, FiSend, FiPlus, FiTrash2, FiEye, FiDownload, FiCheckCircle, FiAlertCircle, FiClock } from 'react-icons/fi';
import { format } from 'date-fns';

const ResumePage = () => {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'chat'
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I am your AI resume assistant. Upload your resume first, then I can help you:\n\n• Analyze your resume content\n• Answer questions about your experience\n• Suggest improvements\n• Help with job matching\n\nHow can I assist you today?',
      timestamp: new Date().toISOString(),
      sources: []
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const { data: documents = [], isLoading: docsLoading } = useGetMyDocumentsQuery();
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();
  const [runOcr, { isLoading: isOcrRunning }] = useRunOcrProcessMutation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);

    try {
      await uploadDocument(formData).unwrap();
    } catch (err) {
      console.error("Upload failed", err);
      alert('Failed to upload document. Please ensure it is a valid PDF, DOC, DOCX, or image under 5MB.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleOCR = async (docId) => {
    try {
      await runOcr(docId).unwrap();
      // Show success notification
      alert('✅ AI Analysis completed! Your document has been processed and is ready for chat.');
    } catch (err) {
      console.error("OCR failed", err);
      alert('❌ AI Analysis failed. Please try again.');
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isChatLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsChatLoading(true);

    try {
      // Refresh Keycloak token before making the request
      await keycloak.updateToken(5);

      const response = await fetch('/api/v1/chat/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${keycloak.token}`
        },
        body: JSON.stringify({
          message: inputMessage,
          documentIds: selectedDocuments
        })
      });

      const data = await response.json();

      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: data.timestamp,
        sources: data.sources || []
      };

      setChatMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI chat failed:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString(),
        sources: []
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleDocument = (docId) => {
    setSelectedDocuments(prev =>
      prev.includes(docId)
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const clearChat = () => {
    setChatMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'Hello! I am your AI resume assistant. Upload your resume first, then I can help you:\n\n• Analyze your resume content\n• Answer questions about your experience\n• Suggest improvements\n• Help with job matching\n\nHow can I assist you today?',
        timestamp: new Date().toISOString(),
        sources: []
      }
    ]);
  };

  const processedDocuments = documents.filter(doc => doc.parse_status === 'completed');
  const pendingDocuments = documents.filter(doc => doc.parse_status === 'pending');

  return (
    <div className="w-full pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <FiFileText className="text-blue-500" size={32} />
            Resume Center
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Upload your resume for AI analysis and chat with your personal career assistant
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-100 rounded-xl p-1 mb-8">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'upload'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-500 hover:text-slate-700'
            }`}
        >
          <FiUploadCloud size={18} />
          Upload & Analysis
        </button>
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'chat'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-500 hover:text-slate-700'
            }`}
        >
          <FiCpu size={18} />
          AI Assistant Chat
        </button>
      </div>

      {activeTab === 'upload' && (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <div
              className={`relative flex flex-col items-center justify-center p-8 rounded-3xl border-2 border-dashed transition-all cursor-pointer bg-white ${dragActive
                ? 'border-blue-500 bg-blue-50'
                : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
                }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                onChange={(e) => handleFileUpload(e.target.files[0])}
              />
              {isUploading ? (
                <div className="flex flex-col items-center py-6 text-blue-500">
                  <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-4" />
                  <p className="font-semibold text-slate-700">Uploading...</p>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
                    <FiUploadCloud size={32} />
                  </div>
                  <p className="text-slate-800 font-bold mb-2 text-center">Click or drag file here</p>
                  <p className="text-slate-400 text-sm text-center">PDF, DOCX, PNG, JPG up to 5MB</p>
                </>
              )}
            </div>

            {/* Info Card */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
                <FiCpu /> How AI Analysis Works
              </h3>
              <div className="space-y-3 text-sm text-blue-800">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs font-bold text-blue-700 flex-shrink-0 mt-0.5">1</div>
                  <p>Upload your resume in any format</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs font-bold text-blue-700 flex-shrink-0 mt-0.5">2</div>
                  <p>Click "Run AI Analysis" to extract text</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs font-bold text-blue-700 flex-shrink-0 mt-0.5">3</div>
                  <p>AI processes and vectorizes content</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-blue-200 rounded-full flex items-center justify-center text-xs font-bold text-blue-700 flex-shrink-0 mt-0.5">4</div>
                  <p>Chat with AI about your resume</p>
                </div>
              </div>
            </div>
          </div>

          {/* Documents List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200">
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-800">My Resume Documents</h2>
                <p className="text-sm text-slate-500 mt-1">
                  {processedDocuments.length} processed, {pendingDocuments.length} pending analysis
                </p>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {docsLoading ? (
                  <div className="space-y-3 p-6">
                    {[1, 2].map(i => (
                      <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : documents.length === 0 ? (
                  <div className="flex flex-col items-center py-16">
                    <FiFileText size={48} className="text-slate-300 mb-4" />
                    <p className="text-slate-600 font-medium">No documents uploaded yet.</p>
                    <p className="text-slate-400 text-sm">Upload your resume to get started.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {documents.map((doc) => (
                      <div key={doc.id} className="p-4 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                              <FiFileText className={doc.mime_type?.includes('pdf') ? 'text-red-500' : 'text-blue-500'} />
                            </div>
                            <div>
                              <h3 className="font-semibold text-slate-800 text-sm">{doc.original_filename}</h3>
                              <p className="text-xs text-slate-500">
                                {format(new Date(doc.created_at), 'MMM dd, yyyy')} • {(doc.file_size / 1024 / 1024).toFixed(1)} MB
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${doc.parse_status === 'completed' ? 'bg-emerald-50 text-emerald-700' :
                              doc.parse_status === 'pending' ? 'bg-amber-50 text-amber-700' :
                                'bg-red-50 text-red-700'
                              }`}>
                              {doc.parse_status === 'completed' && <FiCheckCircle size={12} />}
                              {doc.parse_status === 'pending' && <FiClock size={12} />}
                              {doc.parse_status === 'failed' && <FiAlertCircle size={12} />}
                              {doc.parse_status}
                            </span>

                            {doc.parse_status === 'pending' || doc.parse_status === 'failed' ? (
                              <button
                                onClick={() => handleOCR(doc.id)}
                                disabled={isOcrRunning}
                                className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition disabled:opacity-60"
                              >
                                <FiCpu size={12} />
                                {isOcrRunning ? 'Processing...' : 'Run AI Analysis'}
                              </button>
                            ) : (
                              <button className="p-2 text-slate-400 hover:text-slate-600 transition">
                                <FiEye size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Document Selector */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Select Documents</h3>
              <p className="text-sm text-slate-500 mb-4">Choose which resumes to reference</p>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {processedDocuments.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">
                    Upload and process documents first
                  </p>
                ) : (
                  processedDocuments.map(doc => (
                    <button
                      key={doc.id}
                      onClick={() => toggleDocument(doc.id)}
                      className={`w-full p-3 rounded-lg border-2 text-left transition ${selectedDocuments.includes(doc.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <FiFileText className="text-slate-400" size={16} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-700 truncate">{doc.original_filename}</p>
                          <p className="text-xs text-slate-400">Processed</p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {selectedDocuments.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => setSelectedDocuments([])}
                    className="w-full px-3 py-2 text-sm text-slate-500 hover:text-slate-700 transition"
                  >
                    Clear selection ({selectedDocuments.length})
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-slate-200 flex flex-col h-[600px]">
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${message.role === 'assistant'
                      ? 'bg-gradient-to-br from-purple-500 to-indigo-600'
                      : 'bg-gradient-to-br from-blue-500 to-cyan-500'
                      }`}>
                      {message.role === 'assistant' ? (
                        <FiCpu size={16} className="text-white" />
                      ) : (
                        <div className="text-white text-sm font-bold">U</div>
                      )}
                    </div>

                    <div className={`flex-1 max-w-3xl ${message.role === 'user' ? 'text-right' : ''}`}>
                      <div className={`inline-block p-4 rounded-2xl ${message.role === 'assistant'
                        ? 'bg-slate-100 border border-slate-200'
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
                              {source?.filename || `Document ${idx + 1}`}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Timestamp */}
                      <p className="text-xs text-slate-400 mt-1">
                        {message.timestamp && !isNaN(new Date(message.timestamp).getTime())
                          ? format(new Date(message.timestamp), 'HH:mm')
                          : 'Just now'
                        }
                      </p>
                    </div>
                  </div>
                ))}

                {/* Loading Indicator */}
                {isChatLoading && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                      <FiCpu size={16} className="text-white" />
                    </div>
                    <div className="flex-1 max-w-3xl">
                      <div className="inline-block p-4 rounded-2xl bg-slate-100 border border-slate-200">
                        <div className="flex items-center gap-2 text-slate-500">
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                          <span className="text-sm ml-2">Analyzing documents...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-6 border-t border-slate-200">
                <div className="flex gap-3">
                  <input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask me anything about your resume..."
                    className="flex-1 px-4 py-3 bg-slate-100 border-0 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-slate-700 placeholder-slate-400"
                    rows={2}
                    disabled={isChatLoading}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isChatLoading}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <FiSend size={18} />
                    {isChatLoading ? 'Sending...' : 'Send'}
                  </button>
                  <button
                    onClick={clearChat}
                    className="px-4 py-3 text-slate-400 hover:text-red-500 transition"
                    title="Clear conversation"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
                <p className="text-xs text-slate-400 mt-2 text-center">
                  AI responses are based on your uploaded resume documents
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumePage;
