import React, { useState } from 'react';
import { 
  useGetReportsQuery, 
  useUpdateReportStatusMutation 
} from './adminApiSlice';
import { 
  FiAlertTriangle, FiCheckCircle, FiXCircle, FiClock, 
  FiUser, FiFileText, FiChevronRight, FiRefreshCw, 
  FiFlag, FiMessageCircle, FiBriefcase
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const STATUS_CONFIG = {
  pending: { 
    color: 'bg-amber-50 text-amber-700 border-amber-200', 
    icon: <FiClock size={14} />,
    label: 'Pending'
  },
  resolved: { 
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200', 
    icon: <FiCheckCircle size={14} />,
    label: 'Resolved'
  },
  dismissed: { 
    color: 'bg-slate-50 text-slate-600 border-slate-200', 
    icon: <FiXCircle size={14} />,
    label: 'Dismissed'
  },
};

const TYPE_CONFIG = {
  user: { icon: <FiUser size={16} />, label: 'User' },
  project: { icon: <FiBriefcase size={16} />, label: 'Project' },
  job: { icon: <FiFileText size={16} />, label: 'Job' },
  comment: { icon: <FiMessageCircle size={16} />, label: 'Comment' },
};

const ReportsPage = () => {
  const [filter, setFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [actionModal, setActionModal] = useState(null);

  const { data: reports, isLoading, isError, refetch, isFetching } = useGetReportsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateReportStatusMutation();

  const filteredReports = reports?.filter(rep => 
    filter === 'all' || rep.status === filter
  ) || [];

  const handleAction = async (status) => {
    if (!selectedReport) return;
    try {
      await updateStatus({ 
        id: selectedReport.id, 
        status 
      }).unwrap();
      setActionModal(null);
      setSelectedReport(null);
    } catch (error) {
      console.error('Failed to update report:', error);
    }
  };

  const counts = {
    all: reports?.length || 0,
    pending: reports?.filter(r => r.status === 'pending').length || 0,
    resolved: reports?.filter(r => r.status === 'resolved').length || 0,
    dismissed: reports?.filter(r => r.status === 'dismissed').length || 0,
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
          <h1 className="text-2xl font-bold text-slate-900">Content Reports</h1>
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
        {['all', 'pending', 'resolved', 'dismissed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              filter === status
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
                <div className="w-10 h-10 bg-slate-200 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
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
            <FiAlertTriangle size={32} />
          </div>
          <p className="text-slate-700 font-semibold">Failed to load reports</p>
          <button 
            onClick={refetch}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredReports.length === 0 && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-400">
            <FiCheckCircle size={36} />
          </div>
          <p className="text-slate-700 font-semibold text-lg">
            {filter === 'all' ? 'No reports' : `No ${filter} reports`}
          </p>
          <p className="text-slate-400 text-sm">
            {filter === 'pending' ? 'All reports have been handled!' : 'User reports will appear here.'}
          </p>
        </div>
      )}

      {/* Reports List */}
      {!isLoading && !isError && filteredReports.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List */}
          <div className="lg:col-span-2 space-y-4">
            {filteredReports.map((report) => (
              <div 
                key={report.id}
                onClick={() => setSelectedReport(report)}
                className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all ${
                  selectedReport?.id === report.id 
                    ? 'border-blue-500 ring-2 ring-blue-500/20' 
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      TYPE_CONFIG[report.target_type]?.icon 
                        ? 'bg-red-50 text-red-500' 
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      <FiFlag size={18} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-xs font-medium text-slate-600 flex items-center gap-1">
                          {TYPE_CONFIG[report.target_type]?.icon}
                          {TYPE_CONFIG[report.target_type]?.label || report.target_type}
                        </span>
                        <span className="text-xs text-slate-400">
                          reported by {report.users?.username || report.users?.email || 'Anonymous'}
                        </span>
                      </div>
                      <p className="text-slate-900 font-medium line-clamp-2">
                        {report.reason || 'No reason provided'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(report.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${STATUS_CONFIG[report.status]?.color}`}>
                    {STATUS_CONFIG[report.status]?.icon}
                    {STATUS_CONFIG[report.status]?.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-1">
            {selectedReport ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-6">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Report Details</h2>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Report Type</p>
                    <div className="flex items-center gap-2 mt-1">
                      {TYPE_CONFIG[selectedReport.target_type]?.icon}
                      <span className="text-slate-900 font-medium">
                        {TYPE_CONFIG[selectedReport.target_type]?.label || selectedReport.target_type}
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Target ID</p>
                    <p className="text-slate-900 mt-1 font-mono text-sm">
                      {selectedReport.target_id?.slice(0, 8)}...
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Reported By</p>
                    <p className="text-slate-900 mt-1">
                      {selectedReport.users?.username || selectedReport.users?.email || 'Anonymous'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Date</p>
                    <p className="text-slate-900 mt-1">
                      {new Date(selectedReport.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Reason</p>
                    <p className="text-slate-700 mt-1 text-sm leading-relaxed">
                      {selectedReport.reason || 'No reason provided'}
                    </p>
                  </div>

                  {selectedReport.description && (
                    <div>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Additional Details</p>
                      <p className="text-slate-700 mt-1 text-sm leading-relaxed">
                        {selectedReport.description}
                      </p>
                    </div>
                  )}
                </div>

                {selectedReport.status === 'pending' && (
                  <div className="mt-6 pt-6 border-t border-slate-100 flex gap-3">
                    <button
                      onClick={() => setActionModal('resolve')}
                      disabled={isUpdating}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium transition disabled:opacity-50"
                    >
                      Mark Resolved
                    </button>
                    <button
                      onClick={() => setActionModal('dismiss')}
                      disabled={isUpdating}
                      className="flex-1 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-sm font-medium transition disabled:opacity-50"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 text-center sticky top-6">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 mx-auto mb-3">
                  <FiChevronRight size={24} />
                </div>
                <p className="text-slate-500 text-sm">Select a report to view details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Confirmation Modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4 ${
              actionModal === 'resolve' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
            }`}>
              {actionModal === 'resolve' ? <FiCheckCircle size={24} /> : <FiXCircle size={24} />}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 text-center mb-2">
              {actionModal === 'resolve' ? 'Mark as Resolved?' : 'Dismiss Report?'}
            </h3>
            <p className="text-slate-500 text-sm text-center mb-6">
              {actionModal === 'resolve' 
                ? 'This report will be marked as resolved. Appropriate action should be taken on the reported content.'
                : 'This report will be dismissed. No action will be taken on the reported content.'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setActionModal(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction(actionModal === 'resolve' ? 'resolved' : 'dismissed')}
                disabled={isUpdating}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition disabled:opacity-50 ${
                  actionModal === 'resolve' 
                    ? 'bg-emerald-600 hover:bg-emerald-700' 
                    : 'bg-slate-600 hover:bg-slate-700'
                }`}
              >
                {isUpdating ? 'Processing...' : actionModal === 'resolve' ? 'Resolve' : 'Dismiss'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
