import React, { useState } from 'react';
import { useGetProjectsQuery } from './projectApiSlice';
import { useGetMeQuery } from '../users/userApiSlice';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import ProjectBoardCard from './components/ProjectBoardCard';
import CreateProjectModal from './components/CreateProjectModal';
import { FiBriefcase, FiSearch, FiPlus, FiRefreshCw, FiFilter } from 'react-icons/fi';

const VISIBILITY_FILTERS = ['all', 'public', 'private'];

const ProjectsPage = () => {
  const [search, setSearch] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  const { data: projects = [], isLoading, isError, refetch, isFetching } = useGetProjectsQuery({ search });
  const { data: me } = useGetMeQuery();
  const { hasRole } = useKeycloakAuth();

  // Allow creation for premium users OR company_rep role
  const isPremium = me?.subscription_tier === 'premium' || hasRole(['company_rep', 'admin']);

  const filtered = projects.filter((p) =>
    visibilityFilter === 'all' || p.visibility === visibilityFilter
  );

  return (
    <div className="max-w-6xl mx-auto pb-12 space-y-6">

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FiBriefcase className="text-blue-500" size={24} />
            Projects
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Explore collaborative projects or launch your own workspace
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refetch}
            disabled={isFetching}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition disabled:opacity-50"
          >
            <FiRefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-md shadow-blue-500/20 hover:opacity-90 transition text-sm"
          >
            <FiPlus size={18} />
            New Project
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title or description…"
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
          />
        </div>
        {/* Visibility filter tabs */}
        <div className="flex bg-slate-100 rounded-xl p-1">
          {VISIBILITY_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setVisibilityFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${visibilityFilter === f
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Strip */}
      {!isLoading && !isError && (
        <div className="flex items-center gap-6 text-sm text-slate-500">
          <span>
            <strong className="text-slate-800 font-bold">{filtered.length}</strong> project{filtered.length !== 1 ? 's' : ''}
          </span>
          <span className="text-slate-300">|</span>
          {isPremium ? (
            <span className="text-emerald-600 font-medium">✓ You can create projects</span>
          ) : (
            <span className="text-amber-600 font-medium">⚡ Upgrade to Premium to create projects</span>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
              <div className="h-40 bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="flex justify-between">
                  <div className="h-5 bg-slate-200 rounded-full w-16" />
                  <div className="h-3 bg-slate-100 rounded w-12" />
                </div>
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center py-20 gap-4">
          <div className="text-4xl">⚠️</div>
          <p className="text-slate-700 font-semibold">Failed to load projects.</p>
          <button onClick={refetch} className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">
            Try Again
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && filtered.length === 0 && (
        <div className="flex flex-col items-center py-24 gap-4">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center text-blue-400">
            <FiBriefcase size={40} />
          </div>
          <p className="text-slate-800 font-bold text-xl">No projects yet</p>
          <p className="text-slate-400 text-sm text-center max-w-sm">
            {search
              ? 'No projects match your search term.'
              : 'Be the first to launch a collaborative project workspace!'}
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl shadow-md hover:opacity-90 transition text-sm mt-2"
          >
            <FiPlus size={16} /> Launch First Project
          </button>
        </div>
      )}

      {/* Projects Grid */}
      {!isLoading && !isError && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((project) => (
            <ProjectBoardCard
              key={project.id}
              project={project}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <CreateProjectModal
          onClose={() => setShowModal(false)}
          isPremium={isPremium}
        />
      )}

    </div>
  );
};

export default ProjectsPage;
