import React, { useState, useEffect } from 'react';
import { useLazySearchGlobalQuery, useLazySearchTalentQuery } from './searchApiSlice';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import { 
  FiSearch, FiUsers, FiBriefcase, FiFolder, FiX, FiLoader,
  FiTrendingUp, FiZap, FiFilter, FiTarget, FiAward
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'users' | 'jobs' | 'projects' | 'talent'
  const [hasSearched, setHasSearched] = useState(false);
  
  const { hasRole } = useKeycloakAuth();
  const isRecruiter = hasRole(['recruiter', 'company_rep', 'admin']);
  
  const [triggerGlobalSearch, { data: globalResults, isLoading: loadingGlobal, error: globalError }] = useLazySearchGlobalQuery();
  const [triggerTalentSearch, { data: talentResults, isLoading: loadingTalent, error: talentError }] = useLazySearchTalentQuery();

  const isLoading = loadingGlobal || loadingTalent;
  const error = globalError || talentError;

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        if (activeTab === 'talent' && isRecruiter) {
          triggerTalentSearch({ q: query, limit: 10 });
        } else {
          triggerGlobalSearch({ q: query, limit: 10 });
        }
        setHasSearched(true);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, activeTab, triggerGlobalSearch, triggerTalentSearch, isRecruiter]);

  const handleClear = () => {
    setQuery('');
    setHasSearched(false);
  };

  const getActiveResults = () => {
    if (activeTab === 'talent') return { users: talentResults || [] };
    if (!globalResults) return {};
    
    switch (activeTab) {
      case 'users': return { users: globalResults.users };
      case 'jobs': return { jobs: globalResults.jobs };
      case 'projects': return { projects: globalResults.projects };
      default: return globalResults;
    }
  };

  const results = getActiveResults();
  const hasResults = results.users?.length || results.jobs?.length || results.projects?.length;

  const getResultCount = () => {
    if (!globalResults) return 0;
    return (globalResults.users?.length || 0) + 
           (globalResults.jobs?.length || 0) + 
           (globalResults.projects?.length || 0);
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Semantic Search</h1>
        <p className="text-slate-500">Search using natural language - find users, jobs, and projects by meaning, not just keywords</p>
      </div>

      {/* Search Box */}
      <div className="max-w-3xl mx-auto mb-8">
        <div className="relative">
          <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try: 'experts in React with 5 years experience' or 'machine learning projects'"
            className="w-full pl-14 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
          />
          {query && (
            <button
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              <FiX size={20} />
            </button>
          )}
        </div>
        
        {/* Search Suggestions */}
        {!hasSearched && (
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <span className="text-sm text-slate-400">Try:</span>
            {[
              'senior frontend developer',
              'data science projects',
              'remote jobs in Paris',
              'team leaders'
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setQuery(suggestion)}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm rounded-full transition"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      {hasSearched && (
        <div className="flex justify-center gap-2 mb-6">
          {[
            { key: 'all', label: 'All Results', icon: FiTrendingUp, count: getResultCount() },
            { key: 'users', label: 'People', icon: FiUsers, count: globalResults?.users?.length },
            { key: 'jobs', label: 'Jobs', icon: FiBriefcase, count: globalResults?.jobs?.length },
            { key: 'projects', label: 'Projects', icon: FiFolder, count: globalResults?.projects?.length },
            ...(isRecruiter ? [{ key: 'talent', label: 'Talent Search', icon: FiTarget, count: null }] : []),
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                activeTab === tab.key
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
              {tab.count !== undefined && tab.count !== null && (
                <span className={`ml-1 px-2 py-0.5 rounded-full text-xs ${
                  activeTab === tab.key ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center py-16">
          <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
          <p className="text-slate-500">Searching with AI...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="flex flex-col items-center py-16 gap-4">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-400">
            <FiX size={32} />
          </div>
          <p className="text-slate-700 font-semibold">Search failed</p>
          <p className="text-slate-400 text-sm">{error.message || 'Something went wrong'}</p>
        </div>
      )}

      {/* Results */}
      {!isLoading && !error && hasSearched && (
        <>
          {hasResults ? (
            <div className="space-y-8">
              {/* Users Results */}
              {results.users?.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <FiUsers className="text-indigo-500" />
                    People
                    <span className="text-sm font-normal text-slate-400">({results.users.length})</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.users.map((user) => (
                      <Link
                        key={user.id}
                        to={`/dashboard/profile/${user.id}`}
                        className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-indigo-300 transition-all"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-semibold">
                            {user.profiles?.first_name?.[0] || user.username?.[0] || '?'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 truncate">
                              {user.profiles?.first_name} {user.profiles?.last_name}
                            </h3>
                            <p className="text-sm text-slate-500 truncate">{user.profiles?.headline || user.username}</p>
                            
                            {user.user_skills?.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {user.user_skills.slice(0, 3).map((skill, idx) => (
                                  <span key={idx} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs rounded">
                                    {skill.skills?.name}
                                  </span>
                                ))}
                                {user.user_skills.length > 3 && (
                                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-xs rounded">
                                    +{user.user_skills.length - 3}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Jobs Results */}
              {results.jobs?.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <FiBriefcase className="text-emerald-500" />
                    Jobs
                    <span className="text-sm font-normal text-slate-400">({results.jobs.length})</span>
                  </h2>
                  <div className="space-y-3">
                    {results.jobs.map((job) => (
                      <div
                        key={job.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-emerald-300 transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-slate-900">{job.title}</h3>
                            <p className="text-sm text-slate-500">{job.companies?.name}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            job.status === 'published' ? 'bg-emerald-50 text-emerald-600' :
                            job.status === 'draft' ? 'bg-slate-100 text-slate-600' :
                            'bg-amber-50 text-amber-600'
                          }`}>
                            {job.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mt-2 line-clamp-2">{job.description}</p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {job.work_mode && (
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg">
                              {job.work_mode}
                            </span>
                          )}
                          {job.experience_level && (
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg">
                              {job.experience_level}
                            </span>
                          )}
                          {job.location && (
                            <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg">
                              {job.location}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects Results */}
              {results.projects?.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <FiFolder className="text-amber-500" />
                    Projects
                    <span className="text-sm font-normal text-slate-400">({results.projects.length})</span>
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.projects.map((project) => (
                      <div
                        key={project.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-amber-300 transition-all"
                      >
                        <h3 className="font-semibold text-slate-900 mb-2">{project.title}</h3>
                        <p className="text-sm text-slate-600 line-clamp-2 mb-3">{project.description}</p>
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            project.status === 'active' ? 'bg-emerald-50 text-emerald-600' :
                            project.status === 'draft' ? 'bg-slate-100 text-slate-600' :
                            'bg-blue-50 text-blue-600'
                          }`}>
                            {project.status}
                          </span>
                          {project.progress_pct > 0 && (
                            <div className="flex items-center gap-2">
                              <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-amber-500 rounded-full"
                                  style={{ width: `${project.progress_pct}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-500">{project.progress_pct}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-4">
                <FiSearch size={36} />
              </div>
              <p className="text-slate-700 font-semibold text-lg">No results found</p>
              <p className="text-slate-400 text-sm mt-1">Try adjusting your search query</p>
            </div>
          )}
        </>
      )}

      {/* Initial State */}
      {!hasSearched && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 mb-4">
              <FiZap size={24} />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">AI-Powered</h3>
            <p className="text-sm text-slate-600">Uses semantic vector similarity to understand the meaning behind your search, not just keywords.</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 mb-4">
              <FiAward size={24} />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Smart Matching</h3>
            <p className="text-sm text-slate-600">Finds relevant results even when terminology differs between your query and the content.</p>
          </div>
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-4">
              <FiFilter size={24} />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Unified Search</h3>
            <p className="text-sm text-slate-600">Search across users, jobs, and projects all at once with a single query.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
