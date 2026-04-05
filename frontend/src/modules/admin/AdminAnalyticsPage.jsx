import React from 'react';
import { useGetAdminAnalyticsQuery } from './adminApiSlice';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
  FiTrendingUp, FiUsers, FiBriefcase, FiCalendar, FiActivity,
  FiPieChart, FiBarChart2, FiRefreshCw
} from 'react-icons/fi';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

const ChartCard = ({ title, icon, children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-slate-200 p-6 shadow-sm ${className}`}>
    <div className="flex items-center gap-3 mb-4">
      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
    </div>
    {children}
  </div>
);

const StatCard = ({ title, value, subtext, icon, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
      <div className="mt-4">
        <p className="text-3xl font-bold text-slate-900">{value?.toLocaleString() || 0}</p>
        <p className="text-sm font-medium text-slate-600 mt-1">{title}</p>
        {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
      </div>
    </div>
  );
};

const AdminAnalyticsPage = () => {
  const { data: analytics, isLoading, isError, refetch } = useGetAdminAnalyticsQuery();

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto pb-12">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-64 bg-slate-200 rounded-lg" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 h-32" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 h-80" />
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
          <FiActivity size={32} />
        </div>
        <p className="text-slate-700 font-semibold text-lg">Failed to load analytics</p>
        <button
          onClick={refetch}
          className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition flex items-center gap-2"
        >
          <FiRefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  const {
    userGrowth = [],
    projectStats = {},
    jobStats = {},
    companyStats = {},
    eventStats = {},
    engagementStats = {},
    topSkills = [],
    platformActivity = []
  } = analytics || {};

  // Prepare chart data
  const pieData = [
    { name: 'Active Users', value: analytics?.activeUsers || 0, color: COLORS[0] },
    { name: 'Inactive Users', value: (analytics?.totalUsers || 0) - (analytics?.activeUsers || 0), color: COLORS[3] },
  ];

  const projectPieData = [
    { name: 'Active', value: projectStats.active || 0, color: COLORS[1] },
    { name: 'Completed', value: projectStats.completed || 0, color: COLORS[0] },
  ];

  const engagementData = [
    { name: 'Project Likes', value: engagementStats.projectLikes || 0, fullMark: 100 },
    { name: 'Comments', value: engagementStats.projectComments || 0, fullMark: 100 },
    { name: 'Job Apps', value: engagementStats.jobApplications || 0, fullMark: 100 },
    { name: 'Event Regs', value: engagementStats.eventRegistrations || 0, fullMark: 100 },
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white">
              <FiBarChart2 size={20} />
            </div>
            Platform Analytics
          </h1>
          <p className="text-slate-500 text-sm mt-1">Comprehensive insights across all modules</p>
        </div>
        <button
          onClick={refetch}
          className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition flex items-center gap-2"
        >
          <FiRefreshCw size={16} />
          <span className="text-sm font-medium">Refresh</span>
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Users"
          value={analytics?.totalUsers}
          subtext={`${analytics?.newUsers || 0} new this month`}
          icon={<FiUsers size={24} />}
          color="blue"
        />
        <StatCard
          title="Active Projects"
          value={projectStats.active}
          subtext={`${projectStats.total || 0} total projects`}
          icon={<FiBriefcase size={24} />}
          color="green"
        />
        <StatCard
          title="Published Jobs"
          value={jobStats.active}
          subtext={`${jobStats.total || 0} total jobs`}
          icon={<FiTrendingUp size={24} />}
          color="amber"
        />
        <StatCard
          title="Verified Companies"
          value={companyStats.verified}
          subtext={`${companyStats.pending || 0} pending verification`}
          icon={<FiCalendar size={24} />}
          color="purple"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* User Growth Over Time */}
        <ChartCard title="User Growth (12 Months)" icon={<FiTrendingUp size={20} />}>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={userGrowth}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
              <Area type="monotone" dataKey="count" stroke={COLORS[0]} fillOpacity={1} fill="url(#colorUsers)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Platform Activity (Last 7 Days) */}
        <ChartCard title="Platform Activity (Last 7 Days)" icon={<FiActivity size={20} />}>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={platformActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="#64748b" angle={-45} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
              <Legend />
              <Line type="monotone" dataKey="users" stroke={COLORS[0]} strokeWidth={2} dot={false} name="New Users" />
              <Line type="monotone" dataKey="projects" stroke={COLORS[1]} strokeWidth={2} dot={false} name="Projects" />
              <Line type="monotone" dataKey="jobs" stroke={COLORS[2]} strokeWidth={2} dot={false} name="Jobs" />
              <Line type="monotone" dataKey="applications" stroke={COLORS[4]} strokeWidth={2} dot={false} name="Applications" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* User Distribution */}
        <ChartCard title="User Status Distribution" icon={<FiPieChart size={20} />}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Project Status */}
        <ChartCard title="Project Status" icon={<FiBriefcase size={20} />}>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={projectPieData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {projectPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Top Skills */}
        <ChartCard title="Top 10 Skills" icon={<FiBarChart2 size={20} />} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topSkills} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={100} stroke="#64748b" />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
              <Bar dataKey="count" fill={COLORS[4]} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Engagement Radar */}
        <ChartCard title="Engagement Metrics (30 Days)" icon={<FiActivity size={20} />}>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={engagementData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 'auto']} />
              <Radar
                name="Engagement"
                dataKey="value"
                stroke={COLORS[0]}
                fill={COLORS[0]}
                fillOpacity={0.3}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Summary Stats */}
        <ChartCard title="Platform Summary" icon={<FiBarChart2 size={20} />}>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Total Events</span>
              <span className="text-slate-900 font-bold">{eventStats.total || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Upcoming Events</span>
              <span className="text-emerald-600 font-bold">{eventStats.upcoming || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Total Companies</span>
              <span className="text-slate-900 font-bold">{companyStats.total || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Jobs Filled</span>
              <span className="text-blue-600 font-bold">{jobStats.filled || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
              <span className="text-slate-600 font-medium">Recent Projects (30d)</span>
              <span className="text-purple-600 font-bold">{projectStats.recent || 0}</span>
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
