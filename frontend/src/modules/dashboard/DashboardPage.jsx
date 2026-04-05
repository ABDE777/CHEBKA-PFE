import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetActivityQuery } from '../users/userApiSlice';
import {
  FiActivity,
  FiBriefcase,
  FiCalendar,
  FiFileText,
  FiBell,
  FiUser,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiRefreshCw,
  FiFilter,
  FiTrendingUp
} from 'react-icons/fi';

const STATUS_COLORS = {
  pending: 'text-amber-600 bg-amber-50',
  confirmed: 'text-emerald-600 bg-emerald-50',
  rejected: 'text-red-600 bg-red-50',
  cancelled: 'text-slate-600 bg-slate-50',
  attended: 'text-blue-600 bg-blue-50',
  active: 'text-green-600 bg-green-50',
  completed: 'text-purple-600 bg-purple-50'
};

const TYPE_ICONS = {
  job_application: FiBriefcase,
  event_registration: FiCalendar,
  project_request: FiActivity,
  notification: FiBell
};

const DashboardPage = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const { data: activity, isLoading, isError, refetch } = useGetActivityQuery();

  const filterActivity = (items) => {
    if (activeFilter === 'all') return items;
    return items.filter(item => item.type === activeFilter);
  };

  const allActivity = activity ? [
    ...(activity.jobApplications || []),
    ...(activity.eventRegistrations || []),
    ...(activity.projectJoinRequests || activity.projectRequests || []),
    ...(activity.notifications || [])
  ] : [];

  const filteredActivity = filterActivity(allActivity);
  const stats = activity ? {
    total: allActivity.length,
    pending: allActivity.filter(item => item.status === 'pending').length,
    confirmed: allActivity.filter(item => ['confirmed', 'active', 'attended'].includes(item.status)).length,
    recent: allActivity.filter(item => {
      const date = item.appliedAt || item.registeredAt || item.requestedAt || item.joinedAt || item.createdAt;
      return new Date(date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    }).length
  } : { total: 0, pending: 0, confirmed: 0, recent: 0 };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const renderActivityItem = (item) => {
    const Icon = TYPE_ICONS[item.type];
    const statusColor = STATUS_COLORS[item.status] || STATUS_COLORS.pending;
    const href =
      item.type === 'job_application'
        ? '/jobs'
        : item.type === 'event_registration'
        ? '/events'
        : item.type === 'project_request' && item.projectId
        ? `/projects/${item.projectId}`
        : item.type === 'notification'
        ? '/dashboard'
        : null;

    const content = (
      <div className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 flex-shrink-0">
              <Icon size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-900 truncate">{item.title}</h3>
              <p className="text-sm text-slate-600 mt-1">
                {item.company && `at ${item.company} • `}
                {item.location && `in ${item.location} • `}
                {item.owner && `by ${item.owner} • `}
                {item.message && item.message}
              </p>
              <p className="text-xs text-slate-400 mt-2">
                {formatDate(item.appliedAt || item.registeredAt || item.requestedAt || item.joinedAt || item.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}>
              {item.status}
            </span>
            {item.type === 'notification' && !item.isRead && (
              <div className="w-2 h-2 bg-blue-600 rounded-full" />
            )}
          </div>
        </div>
      </div>
    );

    if (!href) {
      return <div key={item.id}>{content}</div>;
    }

    return (
      <Link key={item.id} to={href} className="block">
        {content}
      </Link>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-72">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center py-20 gap-4">
        <div className="text-4xl">⚠️</div>
        <p className="text-slate-700 font-semibold">Failed to load activity.</p>
        <button onClick={refetch} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full pb-12 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <FiActivity className="text-blue-500" size={32} />
            My Requests & Activity
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Track job applications, project join requests, event access requests, and notifications
          </p>
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition"
        >
          <FiRefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Activity</p>
              <p className="text-3xl font-bold mt-1">{stats.total}</p>
            </div>
            <FiTrendingUp size={24} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm font-medium">Pending</p>
              <p className="text-3xl font-bold mt-1">{stats.pending}</p>
            </div>
            <FiClock size={24} className="text-amber-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Confirmed</p>
              <p className="text-3xl font-bold mt-1">{stats.confirmed}</p>
            </div>
            <FiCheckCircle size={24} className="text-emerald-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">This Week</p>
              <p className="text-3xl font-bold mt-1">{stats.recent}</p>
            </div>
            <FiActivity size={24} className="text-purple-200" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <h3 className="text-lg font-semibold text-slate-800">Filter by:</h3>
        <div className="flex bg-slate-100 rounded-xl p-1">
          {[
            { id: 'all', label: 'All Activity', icon: FiActivity },
            { id: 'job_application', label: 'Job Applications', icon: FiBriefcase },
            { id: 'event_registration', label: 'Event Registrations', icon: FiCalendar },
            { id: 'project_request', label: 'Project Requests', icon: FiUser },
            { id: 'notification', label: 'Notifications', icon: FiBell }
          ].map((filter) => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeFilter === filter.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              <filter.icon size={16} />
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <div className="space-y-4">
        {filteredActivity.length === 0 ? (
          <div className="flex flex-col items-center py-20 bg-white rounded-2xl border border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-4">
              <FiActivity size={36} />
            </div>
            <p className="text-slate-700 font-semibold text-lg">No activity found</p>
            <p className="text-slate-400 text-sm mt-2">
            {activeFilter === 'all'
              ? 'You have no recent activity. Start applying to jobs, registering for events, or joining projects!'
              : `No ${activeFilter.replace('_', ' ')} activity found.`
              }
            </p>
          </div>
        ) : (
          filteredActivity.map(renderActivityItem)
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
