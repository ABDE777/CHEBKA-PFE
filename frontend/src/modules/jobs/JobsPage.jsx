import React, { useState } from 'react';
import { useApplyForJobMutation, useGetJobsQuery, useGetMyApplicationsQuery } from './jobApiSlice';
import JobCard from './components/JobCard';
import { FiBriefcase, FiSearch, FiFilter, FiRefreshCw, FiX } from 'react-icons/fi';

const WORK_MODES = ['all', 'remote', 'hybrid', 'onsite'];
const EXP_LEVELS = ['all', 'junior', 'mid', 'senior', 'lead'];

const JobsPage = () => {
  const [search, setSearch] = useState('');
  const [workMode, setWorkMode] = useState('all');
  const [expLevel, setExpLevel] = useState('all');
  const [selectedJob, setSelectedJob] = useState(null);
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'applied'

  const { data, isLoading, isError, refetch, isFetching } = useGetJobsQuery();
  const jobs = data?.items || [];
  const { data: myApplications = [], isLoading: loadingApps } = useGetMyApplicationsQuery();
  const [applyForJob, { isLoading: isApplying }] = useApplyForJobMutation();

  const filtered = jobs.filter((job) => {
    const matchSearch =
      !search.trim() ||
      job.title?.toLowerCase().includes(search.toLowerCase()) ||
      job.description?.toLowerCase().includes(search.toLowerCase());
    const matchMode = workMode === 'all' || job.work_mode === workMode;
    const matchExp = expLevel === 'all' || job.experience_level === expLevel;
    return matchSearch && matchMode && matchExp;
  });

  const clearFilters = () => {
    setSearch('');
    setWorkMode('all');
    setExpLevel('all');
  };
  const hasFilters = search || workMode !== 'all' || expLevel !== 'all';
  const hasAppliedToSelected = myApplications.some((application) => application.job_offers?.id === selectedJob?.id);

  const handleApply = async () => {
    if (!selectedJob) return;

    if (selectedJob.application_url) {
      window.open(selectedJob.application_url, '_blank', 'noopener,noreferrer');
      return;
    }

    try {
      await applyForJob({ jobId: selectedJob.id, coverLetter: '' }).unwrap();
    } catch (error) {
      console.error('Failed to apply for job:', error);
      alert(error?.data?.message || 'Failed to submit application.');
    }
  };

  return (
    <div className="w-full pb-12">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FiBriefcase className="text-blue-500" size={24} />
            Job Offers
          </h1>
          <p className="text-slate-500 text-sm mt-1">Browse open positions and apply directly from the platform</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Tabs */}
          <div className="flex bg-slate-100 rounded-xl p-1">
            {[
              { key: 'browse', label: 'Browse' },
              { key: 'applied', label: `My Applications (${myApplications.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            onClick={refetch}
            disabled={isFetching}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition disabled:opacity-50"
          >
            <FiRefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {activeTab === 'browse' && (
        <div className="flex gap-6">
          {/* Left Panel - Filters + Job List */}
          <div className="flex-1 min-w-0 space-y-4">

            {/* Search + Filter bar */}
            <div className="flex gap-3">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search job titles or descriptions…"
                  className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                />
              </div>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {WORK_MODES.map((m) => <option key={m} value={m}>{m === 'all' ? 'All Modes' : m}</option>)}
              </select>
              <select
                value={expLevel}
                onChange={(e) => setExpLevel(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {EXP_LEVELS.map((l) => <option key={l} value={l}>{l === 'all' ? 'All Levels' : l}</option>)}
              </select>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition text-sm font-medium"
                >
                  <FiX size={14} /> Clear
                </button>
              )}
            </div>

            {/* Summary */}
            {!isLoading && !isError && (
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
                {filtered.length} position{filtered.length !== 1 ? 's' : ''} found
              </p>
            )}

            {/* Loading Skeleton */}
            {isLoading && (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse space-y-3">
                    <div className="flex gap-3">
                      <div className="w-11 h-11 rounded-xl bg-slate-200 flex-shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3 bg-slate-200 rounded w-1/4" />
                        <div className="h-4 bg-slate-200 rounded w-3/4" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="h-6 w-16 bg-slate-100 rounded-full" />
                      <div className="h-6 w-16 bg-slate-100 rounded-full" />
                    </div>
                    <div className="h-3 bg-slate-100 rounded w-full" />
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {isError && (
              <div className="flex flex-col items-center py-16 gap-3">
                <div className="text-4xl">⚠️</div>
                <p className="text-slate-600 font-semibold">Failed to load job offers.</p>
                <button onClick={refetch} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">
                  Try Again
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !isError && filtered.length === 0 && (
              <div className="flex flex-col items-center py-20 gap-4">
                <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-400">
                  <FiBriefcase size={36} />
                </div>
                <p className="text-slate-700 font-semibold text-lg">No job offers found.</p>
                <p className="text-slate-400 text-sm text-center max-w-sm">
                  {hasFilters ? 'Try adjusting your filters.' : 'No open positions yet. Check back later.'}
                </p>
              </div>
            )}

            {/* Job Cards */}
            {!isLoading && !isError && filtered.length > 0 && (
              <div className="space-y-3">
                {filtered.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSelect={setSelectedJob}
                    isSelected={selectedJob?.id === job.id}
                    hasApplied={myApplications.some((application) => application.job_offers?.id === job.id)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Panel - Job Detail */}
          {selectedJob && (
            <aside className="w-80 flex-shrink-0">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sticky top-6 space-y-5">
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-bold text-slate-900 leading-snug pr-2">{selectedJob.title}</h2>
                  <button onClick={() => setSelectedJob(null)} className="text-slate-400 hover:text-slate-600 transition flex-shrink-0">
                    <FiX size={18} />
                  </button>
                </div>

                <div className="space-y-2">
                  {selectedJob.work_mode && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="w-20 text-xs text-slate-400 font-medium uppercase tracking-wide">Mode</span>
                      <span className="font-medium capitalize">{selectedJob.work_mode}</span>
                    </div>
                  )}
                  {selectedJob.experience_level && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="w-20 text-xs text-slate-400 font-medium uppercase tracking-wide">Level</span>
                      <span className="font-medium capitalize">{selectedJob.experience_level}</span>
                    </div>
                  )}
                  {selectedJob.location && (
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="w-20 text-xs text-slate-400 font-medium uppercase tracking-wide">Location</span>
                      <span className="font-medium">{selectedJob.location}</span>
                    </div>
                  )}
                  {selectedJob.status && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-20 text-xs text-slate-400 font-medium uppercase tracking-wide">Status</span>
                      <span className={`font-semibold capitalize ${selectedJob.status === 'published' ? 'text-green-600' : 'text-slate-500'}`}>
                        {selectedJob.status}
                      </span>
                    </div>
                  )}
                </div>

                {selectedJob.description && (
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-2">Description</p>
                    <p className="text-sm text-slate-600 leading-relaxed">{selectedJob.description}</p>
                  </div>
                )}

                {selectedJob.application_url ? (
                  <a
                    href={selectedJob.application_url}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full py-3 rounded-xl text-sm font-semibold text-center bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                  >
                    Apply on External Site
                  </a>
                ) : (
                  <button
                    onClick={handleApply}
                    className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${
                      selectedJob.status === 'published' && !hasAppliedToSelected
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                    disabled={selectedJob.status !== 'published' || hasAppliedToSelected || isApplying}
                  >
                    {hasAppliedToSelected ? 'Application Submitted' : isApplying ? 'Applying...' : selectedJob.status === 'published' ? 'Apply for this Position' : 'Position Closed'}
                  </button>
                )}
              </div>
            </aside>
          )}
        </div>
      )}

      {/* My Applications Tab */}
      {activeTab === 'applied' && (
        <div className="space-y-3">
          {loadingApps && (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            </div>
          )}
          {!loadingApps && myApplications.length === 0 && (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                <FiBriefcase size={36} />
              </div>
              <p className="text-slate-700 font-semibold text-lg">No applications yet.</p>
              <p className="text-slate-400 text-sm">Browse jobs and hit "Apply Now" to get started.</p>
              <button onClick={() => setActiveTab('browse')} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">
                Browse Jobs
              </button>
            </div>
          )}
          {!loadingApps && myApplications.map((app) => (
            <div key={app.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between shadow-sm">
              <div>
                <p className="font-semibold text-slate-900">{app.job_offers?.title || 'Unknown Position'}</p>
                <p className="text-sm text-slate-500 mt-0.5">{app.job_offers?.companies?.name || 'Unknown Company'}</p>
              </div>
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                app.status === 'accepted' ? 'bg-emerald-50 text-emerald-700' :
                app.status === 'rejected' ? 'bg-red-50 text-red-600' :
                app.status === 'reviewing' ? 'bg-blue-50 text-blue-700' :
                'bg-slate-100 text-slate-600'
              }`}>
                {app.status}
              </span>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default JobsPage;
