import React, { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiCpu,
  FiFileText,
  FiMessageSquare,
  FiSend,
  FiTrash2,
  FiUploadCloud,
  FiX,
} from 'react-icons/fi';
import keycloak from '../../config/keycloak';
import {
  useGetMyDocumentsQuery,
  useRunOcrProcessMutation,
  useUploadDocumentMutation,
} from '../documents/documentApiSlice';

const createWelcomeMessage = (document) => ({
  id: 'welcome',
  role: 'assistant',
  content: document
    ? `I am ready to help with "${document.display_filename || document.original_filename || document.stored_filename}". Ask me to summarize your profile, extract skills, explain experience, or suggest improvements.`
    : 'Upload and process a resume, then start a chat from that document.',
  timestamp: new Date().toISOString(),
  sources: [],
});

const StatusBadge = ({ status }) => {
  const styles =
    status === 'completed'
      ? 'bg-emerald-50 text-emerald-700'
      : status === 'pending'
        ? 'bg-amber-50 text-amber-700'
        : 'bg-red-50 text-red-700';

  return (
    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}>
      {status === 'completed' && <FiCheckCircle size={12} />}
      {status === 'pending' && <FiClock size={12} />}
      {status === 'failed' && <FiAlertCircle size={12} />}
      {status}
    </span>
  );
};

const ResumeChatDrawer = ({
  document,
  messages,
  inputMessage,
  isChatLoading,
  onChangeInput,
  onClose,
  onClear,
  onSend,
  onKeyPress,
  messagesEndRef,
}) => {
  if (!document) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-950/20" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="border-b border-slate-200 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Resume Chat</p>
              <h2 className="mt-2 truncate text-lg font-bold text-slate-900">
                {document.display_filename || document.original_filename || document.stored_filename}
              </h2>
              <p className="mt-1 text-sm text-slate-500">Ask questions about this parsed resume only.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100"
            >
              <FiX size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${message.role === 'assistant'
                  ? 'bg-gradient-to-br from-purple-500 to-indigo-600'
                  : 'bg-gradient-to-br from-blue-500 to-cyan-500'
                  }`}
              >
                {message.role === 'assistant' ? (
                  <FiCpu size={16} className="text-white" />
                ) : (
                  <span className="text-sm font-bold text-white">U</span>
                )}
              </div>

              <div className={`flex-1 ${message.role === 'user' ? 'text-right' : ''}`}>
                <div
                  className={`inline-block max-w-[85%] rounded-2xl p-4 ${message.role === 'assistant'
                    ? 'border border-slate-200 bg-slate-100'
                    : 'bg-blue-600 text-white'
                    }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                </div>

                {message.sources?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.sources.map((source, idx) => (
                      <span
                        key={`${message.id}-source-${idx}`}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600"
                      >
                        <FiFileText size={12} />
                        {source?.filename || `Document ${idx + 1}`}
                      </span>
                    ))}
                  </div>
                )}

                <p className="mt-1 text-xs text-slate-400">
                  {message.timestamp && !Number.isNaN(new Date(message.timestamp).getTime())
                    ? format(new Date(message.timestamp), 'HH:mm')
                    : 'Just now'}
                </p>
              </div>
            </div>
          ))}

          {isChatLoading && (
            <div className="flex gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600">
                <FiCpu size={16} className="text-white" />
              </div>
              <div className="inline-block rounded-2xl border border-slate-200 bg-slate-100 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="ml-2 text-sm">Analyzing your resume...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-slate-200 p-5">
          <div className="flex gap-3">
            <input
              value={inputMessage}
              onChange={(e) => onChangeInput(e.target.value)}
              onKeyDown={onKeyPress}
              placeholder="Ask anything about this resume..."
              className="flex-1 rounded-xl bg-slate-100 px-4 py-3 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              disabled={isChatLoading}
            />
            <button
              onClick={onSend}
              disabled={!inputMessage.trim() || isChatLoading}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FiSend size={18} />
              Send
            </button>
            <button
              onClick={onClear}
              className="px-4 py-3 text-slate-400 transition hover:text-red-500"
              title="Clear conversation"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-slate-400">
            Responses use the selected parsed document as context.
          </p>
        </div>
      </aside>
    </>
  );
};

const ResumePage = () => {
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeChatDocument, setActiveChatDocument] = useState(null);
  const [chatMessages, setChatMessages] = useState([createWelcomeMessage(null)]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [ocrProcessingIds, setOcrProcessingIds] = useState(new Set());

  const { data: documents = [], isLoading: docsLoading } = useGetMyDocumentsQuery();
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();
  const [runOcr, { isLoading: isOcrRunning }] = useRunOcrProcessMutation();
  const getDocumentLabel = (doc) => doc.display_filename || doc.original_filename || doc.stored_filename || 'document';

  const processedDocuments = documents.filter((doc) => doc.parse_status === 'completed');
  const pendingDocuments = documents.filter((doc) => doc.parse_status === 'pending');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleFileUpload = async (file) => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      await uploadDocument(formData).unwrap();
    } catch (err) {
      console.error('Upload failed', err);
      alert('Failed to upload document. Please ensure it is a valid PDF, DOC, DOCX, or image under 5MB.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      await handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleOCR = async (docId) => {
    setOcrProcessingIds(prev => new Set(prev).add(docId));
    try {
      await runOcr(docId).unwrap();
      alert('AI parsing completed. You can now start a chat from this document.');
    } catch (err) {
      console.error('OCR failed', err);
      alert('AI parsing failed. Please try again.');
    } finally {
      setOcrProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(docId);
        return newSet;
      });
    }
  };

  const openChatForDocument = (document) => {
    setActiveChatDocument(document);
    setChatMessages([createWelcomeMessage(document)]);
    setInputMessage('');
    setIsChatOpen(true);
  };

  const closeChatDrawer = () => {
    setIsChatOpen(false);
    setActiveChatDocument(null);
    setInputMessage('');
    setChatMessages([createWelcomeMessage(null)]);
  };

  const clearChat = () => {
    setChatMessages([createWelcomeMessage(activeChatDocument)]);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isChatLoading || !activeChatDocument) return;

    const prompt = inputMessage;
    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsChatLoading(true);

    try {
      await keycloak.updateToken(5);

      const response = await fetch('/api/v1/chat/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${keycloak.token}`,
        },
        body: JSON.stringify({
          message: prompt,
          documentIds: [activeChatDocument.id],
        }),
      });

      const data = await response.json();
      setChatMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-assistant`,
          role: 'assistant',
          content: data.message || 'Sorry, I could not generate a response.',
          timestamp: data.timestamp || new Date().toISOString(),
          sources: data.sources || [],
        },
      ]);
    } catch (error) {
      console.error('AI chat failed:', error);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-error`,
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date().toISOString(),
          sources: [],
        },
      ]);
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

  return (
    <div className="w-full pb-12">
      <div className="mb-8">
        <h1 className="flex items-center gap-3 text-3xl font-bold text-slate-900">
          <FiFileText className="text-blue-500" size={32} />
          Resume Center
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Upload your resume, run AI parsing, then start chat from the processed document card.
        </p>
      </div>

      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div
            className={`cursor-pointer rounded-3xl border-2 border-dashed p-8 text-center transition-all ${dragActive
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
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />

            {isUploading ? (
              <div className="flex flex-col items-center py-6 text-blue-500">
                <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-200 border-t-blue-500" />
                <p className="font-semibold text-slate-700">Uploading...</p>
              </div>
            ) : (
              <>
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
                  <FiUploadCloud size={32} />
                </div>
                <p className="mb-2 text-xl font-bold text-slate-800">Upload your resume</p>
                <p className="text-sm text-slate-400">Click or drag a file here. PDF, DOCX, PNG, JPG up to 5MB.</p>
              </>
            )}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-4">
            {[
              'Upload your resume',
              'Run AI parsing',
              'Wait for completed status',
              'Use Start Chat on the document',
            ].map((step, index) => (
              <div key={step} className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                  {index + 1}
                </div>
                <p className="text-sm font-medium text-slate-700">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-800">My Resume Documents</h2>
            <p className="mt-1 text-sm text-slate-500">
              {processedDocuments.length} processed, {pendingDocuments.length} pending analysis
            </p>
          </div>

          <div className="max-h-[36rem] overflow-y-auto">
            {docsLoading ? (
              <div className="space-y-3 p-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : documents.length === 0 ? (
              <div className="flex flex-col items-center py-16">
                <FiFileText size={48} className="mb-4 text-slate-300" />
                <p className="font-medium text-slate-600">No documents uploaded yet.</p>
                <p className="text-sm text-slate-400">Upload your resume to get started.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-4 transition-colors hover:bg-slate-50 sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                          <FiFileText className={doc.mime_type?.includes('pdf') ? 'text-red-500' : 'text-blue-500'} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-slate-800">{getDocumentLabel(doc)}</h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {format(new Date(doc.created_at), 'MMM dd, yyyy')} • {(doc.file_size / 1024 / 1024).toFixed(1)} MB
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={doc.parse_status} />

                        {(doc.parse_status === 'pending' || doc.parse_status === 'failed') && (
                          <button
                            onClick={() => handleOCR(doc.id)}
                            disabled={ocrProcessingIds.has(doc.id)}
                            className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
                          >
                            <FiCpu size={12} />
                            {ocrProcessingIds.has(doc.id) ? 'Processing...' : 'Run AI Analysis'}
                          </button>
                        )}

                        {doc.parse_status === 'completed' && (
                          <button
                            onClick={() => openChatForDocument(doc)}
                            className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            <FiMessageSquare size={14} />
                            Start Chat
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

      <ResumeChatDrawer
        document={isChatOpen ? activeChatDocument : null}
        messages={chatMessages}
        inputMessage={inputMessage}
        isChatLoading={isChatLoading}
        onChangeInput={setInputMessage}
        onClose={closeChatDrawer}
        onClear={clearChat}
        onSend={handleSendMessage}
        onKeyPress={handleKeyPress}
        messagesEndRef={messagesEndRef}
      />
    </div>
  );
};

export default ResumePage;
