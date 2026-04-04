import React from 'react';
import { useGetAdminStatsQuery } from './adminApiSlice';
import {
  FiUsers, FiTrendingUp, FiActivity, FiUserPlus, FiUserCheck, FiShield,
  FiAlertTriangle
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon, color, trend, href }) => (
  <Link
    to={href}
    className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all group`}
  >
    <div className="flex items-start justify-between">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        {icon}
      </div>
      {trend && (
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
          }`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
    <div className="mt-4">
      <p className="text-3xl font-bold text-slate-900">{value?.toLocaleString() || 0}</p>
      <p className="text-sm text-slate-500 mt-1">{title}</p>
    </div>
  </Link>
);

const AdminDashboardPage = () => {
  const { data: stats, isLoading, isError, refetch } = useGetAdminStatsQuery();

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto pb-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-slate-200 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-7xl mx-auto pb-12 flex flex-col items-center py-20 gap-4">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-400">
          <FiAlertTriangle size={32} />
        </div>
        <p className="text-slate-700 font-semibold text-lg">Failed to load admin statistics</p>
        <button
          onClick={refetch}
          className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers,
      icon: <FiUsers size={24} className="text-blue-600" />,
      color: 'bg-blue-50',
      trend: stats?.usersGrowth,
      href: '/dashboard/admin/users'
    },
    {
      title: 'Active Users',
      value: stats?.activeUsers,
      icon: <FiUserCheck size={24} className="text-emerald-600" />,
      color: 'bg-emerald-50',
      href: '/dashboard/admin/users?status=active'
    },
    {
      title: 'New Users (30d)',
      value: stats?.newUsers,
      icon: <FiUserPlus size={24} className="text-purple-600" />,
      color: 'bg-purple-50',
      trend: stats?.newUsersGrowth,
      href: '/dashboard/admin/users'
    },
    {
      title: 'User Retention',
      value: stats?.retentionRate ? `${stats.retentionRate}%` : 'N/A',
      icon: <FiActivity size={24} className="text-orange-600" />,
      color: 'bg-orange-50',
      href: '/dashboard/admin/users'
    },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-slate-700 to-slate-900 rounded-xl flex items-center justify-center text-white">
              <FiShield size={20} />
            </div>
            Admin Dashboard
          </h1>
          <p className="text-slate-500 text-sm mt-1">Platform overview and management</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Last updated: {new Date().toLocaleString()}</span>
          <button
            onClick={refetch}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition"
          >
            <FiTrendingUp size={16} />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, idx) => (
          <StatCard key={idx} {...card} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            to="/dashboard/admin/users"
            className="flex items-center gap-4 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition group"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 group-hover:scale-110 transition">
              <FiUsers size={20} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Manage Users</p>
              <p className="text-sm text-slate-500">{stats?.totalUsers || 0} total users</p>
            </div>
          </Link>

          <Link
            to="/dashboard/admin/users?role=student"
            className="flex items-center gap-4 p-4 rounded-xl bg-purple-50 hover:bg-purple-100 transition group"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 group-hover:scale-110 transition">
              <FiTrendingUp size={20} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">View Students</p>
              <p className="text-sm text-slate-500">{stats?.studentCount || 0} students</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
