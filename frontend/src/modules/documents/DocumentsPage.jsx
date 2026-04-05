import React, { useRef, useState } from 'react';
import {
  useGetMyDocumentsQuery,
  useUploadDocumentMutation,
  useRunOcrProcessMutation,
  useGenerateCvMutation,
} from './documentApiSlice';
import {
  FiFileText, FiUploadCloud, FiCpu, FiDownload,
  FiCheckCircle, FiClock, FiAlertCircle, FiFile
} from 'react-icons/fi';

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const STATUS_ICONS = {
  pending: <FiClock className="text-amber-500" />,
  completed: <FiCheckCircle className="text-emerald-500" />,
  failed: <FiAlertCircle className="text-rose-500" />,
};

const DocumentsPage = () => {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const { data: documents = [], isLoading } = useGetMyDocumentsQuery();
  const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();
  const [runOcr, { isLoading: isOcrRunning }] = useRunOcrProcessMutation();
  const [generateCv, { isLoading: isGenerating }] = useGenerateCvMutation();

  const getDocumentLabel = (doc) => doc.display_filename || doc.original_filename || doc.stored_filename || 'document';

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
    } catch (err) {
      console.error("OCR failed", err);
    }
  };

  const handleDownloadCV = async () => {
    try {
      const result = await generateCv().unwrap();
      const url = result.downloadUrl;
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename || 'Chebka_Generated_CV.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to generate CV", err);
      alert('You need to add some Skills and Experience to your profile first before generating a CV.');
    }
  };

  return (
    <div className="w-full pb-12 space-y-8">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FiFileText className="text-blue-500" size={24} />
            Document Center
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Upload resumes, trigger semantic AI parsing, and generate ATS-friendly CVs.
          </p>
        </div>
        <button
          onClick={handleDownloadCV}
          disabled={isGenerating}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-semibold rounded-xl shadow-md shadow-emerald-500/20 hover:opacity-90 transition text-sm disabled:opacity-60"
        >
          {isGenerating ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <FiDownload size={18} />
          )}
          Generate Smart CV
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6 items-start">

        {/* Upload Zone */}
        <div className="md:col-span-1">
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
                <span className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-4" />
                <p className="font-semibold text-slate-700">Uploading...</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
                  <FiUploadCloud size={32} />
                </div>
                <p className="text-slate-800 font-bold mb-1 text-center">Click or drag file here</p>
                <p className="text-slate-400 text-xs text-center">PDF, DOC, DOCX, PNG, JPG up to 5MB</p>
              </>
            )}
          </div>

          <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-indigo-900 mb-2 flex items-center gap-2">
              <FiCpu /> How OCR Works
            </h3>
            <p className="text-xs text-indigo-700/80 leading-relaxed indent-0">
              When you hit <strong>Run AI Parse</strong>, our engine extracts the text from your CV, chunks it,
              and calculates high-dimensional vector embeddings using OpenAI standard models. These are stored
              in pgvector to match you automatically with hidden job opportunities.
            </p>
          </div>
        </div>

        {/* Document List */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-lg font-bold text-slate-800">My Uploads</h2>
            <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
              {documents.length} files
            </span>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-20 bg-white rounded-2xl border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white border border-slate-200 border-dashed rounded-3xl">
              <FiFile size={40} className="text-slate-300 mb-4" />
              <p className="text-slate-600 font-medium text-center">No documents uploaded yet.</p>
              <p className="text-slate-400 text-sm mt-1">Upload your CV to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div key={doc.id} className="group bg-white p-5 rounded-2xl border border-slate-200 hover:shadow-md transition-shadow flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">
                      <FiFileText size={22} className={doc.mime_type?.includes('pdf') ? 'text-red-500' : 'text-blue-500'} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm line-clamp-1">{getDocumentLabel(doc)}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 uppercase font-medium">
                          {STATUS_ICONS[doc.parse_status]}
                          {doc.parse_status}
                        </p>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="text-xs text-slate-400">{timeAgo(doc.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  {doc.parse_status === 'pending' || doc.parse_status === 'failed' ? (
                    <button
                      onClick={() => handleOCR(doc.id)}
                      disabled={isOcrRunning}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-200 rounded-xl text-sm font-semibold transition"
                    >
                      <FiCpu size={16} />
                      Run AI Parse
                    </button>
                  ) : (
                    <a
                      href={`/${doc.file_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition"
                    >
                      View File
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default DocumentsPage;
