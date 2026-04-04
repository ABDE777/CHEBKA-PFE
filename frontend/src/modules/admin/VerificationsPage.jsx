import React, { useState } from 'react';
import {
  useGetVerificationRequestsQuery,
  useUpdateVerificationStatusMutation
} from './adminApiSlice';
import {
  FiCheckCircle, FiXCircle, FiClock, FiBriefcase, FiFileText,
  FiChevronRight, FiAlertCircle, FiRefreshCw, FiEye
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  pending: {
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: <FiClock size={14} />,
    label: 'Pending'
  },
  approved: {
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: <FiCheckCircle size={14} />,
    label: 'Approved'
  },
  rejected: {
    color: 'bg-red-50 text-red-700 border-red-200',
    icon: <FiXCircle size={14} />,
    label: 'Rejected'
  },
};

const VerificationsPage = () => {
  const [filter, setFilter] = useState('all');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionModal, setActionModal] = useState(null);
  const [notes, setNotes] = useState('');

  const { data: requests, isLoading, isError, refetch, isFetching } = useGetVerificationRequestsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateVerificationStatusMutation();

  const filteredRequests = requests?.filter(req =>
    filter === 'all' || req.status === filter
  ) || [];

  const handleAction = async (status) => {
    if (!selectedRequest) return;
    try {
      await updateStatus({
        id: selectedRequest.id,
        status,
        notes: notes.trim() || undefined
      }).unwrap();
      setActionModal(null);
      setSelectedRequest(null);
      setNotes('');
    } catch (error) {
      console.error('Failed to update verification:', error);
    }
  };

  const counts = {
    all: requests?.length || 0,
    pending: requests?.filter(r => r.status === 'pending').length || 0,
    approved: requests?.filter(r => r.status === 'approved').length || 0,
    rejected: requests?.filter(r => r.status === 'rejected').length || 0,
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/admin"
            className="text-slate-400 hover:text-slate-600 transition"
          >
            Admin
          </Link>
          <FiChevronRight size={16} className="text-slate-300" />
          <h1 className="text-2xl font-bold text-slate-900">Company Verifications</h1>
        </div>
        <button
          onClick={refetch}
          disabled={isFetching}
          className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition disabled:opacity-50"
        >
          <FiRefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {['all', 'pending', 'approved', 'rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${filter === status
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)} ({counts[status]})
          </button>
        ))}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-slate-200 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-400">
            <FiAlertCircle size={32} />
          </div>
          <p className="text-slate-700 font-semibold">Failed to load verification requests</p>
          <button
            onClick={refetch}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredRequests.length === 0 && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-400">
            <FiCheckCircle size={36} />
          </div>
          <p className="text-slate-700 font-semibold text-lg">
            {filter === 'all' ? 'No verification requests' : `No ${filter} requests`}
          </p>
          <p className="text-slate-400 text-sm">
            {filter === 'pending' ? 'All caught up!' : 'Company verification requests will appear here.'}
          </p>
        </div>
      )}

      {/* Verification Cards */}
      {!isLoading && !isError && filteredRequests.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                onClick={() => setSelectedRequest(request)}
                className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all ${selectedRequest?.id === request.id
                  ? 'border-blue-500 ring-2 ring-blue-500/20'
                  : 'border-slate-200 hover:border-slate-300'
                  }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                      <FiBriefcase size={22} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {request.companies?.name || 'Unknown Company'}
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        Requested by {request.users?.username || request.users?.email || 'Unknown'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(request.requested_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${STATUS_CONFIG[request.status]?.color}`}>
                    {STATUS_CONFIG[request.status]?.icon}
                    {STATUS_CONFIG[request.status]?.label}
                  </span>
                </div>

                {request.documents?.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-2">
                      Attached Documents ({request.documents.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {request.documents.slice(0, 3).map((doc, idx) => (
                        <span
                          key={idx}
                          className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 rounded-lg text-xs text-slate-600"
                        >
                          <FiFileText size={12} />
                          {doc.file_name}
                        </span>
                      ))}
                      {request.documents.length > 3 && (
                        <span className="text-xs text-slate-400">
                          +{request.documents.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-1">
            {selectedRequest ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-6">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Verification Details</h2>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Company</p>
                    <p className="text-slate-900 font-medium mt-1">
                      {selectedRequest.companies?.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Requested By</p>
                    <p className="text-slate-900 mt-1">
                      {selectedRequest.users?.username || selectedRequest.users?.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Date</p>
                    <p className="text-slate-900 mt-1">
                      {new Date(selectedRequest.requested_at).toLocaleString()}
                    </p>
                  </div>

                  {selectedRequest.review_notes && (
                    <div>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Review Notes</p>
                      <p className="text-slate-700 mt-1 text-sm">
                        {selectedRequest.review_notes}
                      </p>
                    </div>
                  )}

                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-2">Documents</p>
                    <div className="space-y-2">
                      {selectedRequest.documents?.map((doc, idx) => (
                        <a
                          key={idx}
                          href={doc.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl text-sm text-slate-700 hover:bg-slate-100 transition"
                        >
                          <FiFileText size={16} className="text-slate-400" />
                          <span className="truncate flex-1">{doc.file_name}</span>
                          <FiEye size={14} className="text-slate-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {selectedRequest.status === 'pending' && (
                  <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add review notes (optional)..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActionModal('approve')}
                        disabled={isUpdating}
                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setActionModal('reject')}
                        disabled={isUpdating}
                        className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium transition disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 text-center sticky top-6">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 mx-auto mb-3">
                  <FiChevronRight size={24} />
                </div>
                <p className="text-slate-500 text-sm">Select a request to view details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Confirmation Modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 ${actionModal === 'approve' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}>
              {actionModal === 'approve' ? <FiCheckCircle size={24} /> : <FiXCircle size={24} />}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 text-center mb-2">
              {actionModal === 'approve' ? 'Approve Verification?' : 'Reject Verification?'}
            </h3>
            <p className="text-slate-500 text-sm text-center mb-6">
              {actionModal === 'approve'
                ? 'This company will be marked as verified and can access all platform features.'
                : 'The company will remain unverified. The requester may submit a new request.'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setActionModal(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction(actionModal === 'approve' ? 'approved' : 'rejected')}
                disabled={isUpdating}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition disabled:opacity-50 ${actionModal === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-red-600 hover:bg-red-700'
                  }`}
              >
                {isUpdating ? 'Processing...' : actionModal === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerificationsPage;
