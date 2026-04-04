import React, { useState } from 'react';
import { useGetFeedQuery } from './feedApiSlice';
import ProjectCard from './components/ProjectCard';
import { FiRefreshCw, FiSearch, FiZap } from 'react-icons/fi';

const FeedPage = () => {
  const [search, setSearch] = useState('');
  const { data, isLoading, isError, refetch, isFetching } = useGetFeedQuery();

  const projects = data?.projects ?? [];

  const filtered = search.trim()
    ? projects.filter((p) =>
        p.title?.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase())
      )
    : projects;

  return (
    <div className="max-w-5xl mx-auto pb-12 space-y-6">

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FiZap className="text-blue-500" size={24} />
            Global Feed
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Latest public projects from the Chebka ecosystem
          </p>
        </div>
        <button
          onClick={refetch}
          disabled={isFetching}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors text-sm font-medium disabled:opacity-50"
        >
          <FiRefreshCw size={15} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects by title or description…"
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition text-sm"
        />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-pulse">
              <div className="h-44 bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="flex gap-3 items-center">
                  <div className="w-9 h-9 rounded-full bg-slate-200" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                    <div className="h-2 bg-slate-100 rounded w-1/3" />
                  </div>
                </div>
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-5/6" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {isError && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-3xl">⚠️</div>
          <p className="text-slate-700 font-semibold">Failed to load the feed.</p>
          <p className="text-slate-400 text-sm">Make sure the backend is running on port 3000.</p>
          <button
            onClick={refetch}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-medium text-sm hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-400">
            <FiZap size={36} />
          </div>
          <p className="text-slate-700 font-semibold text-lg">
            {search ? 'No projects match your search.' : 'The feed is empty!'}
          </p>
          <p className="text-slate-400 text-sm text-center max-w-sm">
            {search
              ? 'Try a different search term.'
              : 'Be the first to publish a project. Upgrade to Premium to create collaborative spaces.'}
          </p>
        </div>
      )}

      {/* Projects Grid */}
      {!isLoading && !isError && filtered.length > 0 && (
        <>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
            {filtered.length} project{filtered.length !== 1 ? 's' : ''} found
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </>
      )}

    </div>
  );
};

export default FeedPage;
