import React, { useState } from 'react';
import { useGetJobRecommendationsQuery, useGetCandidateRecommendationsQuery } from './recommendationsApiSlice';
import { useKeycloakAuth } from '../../components/KeycloakProvider';
import { useGetJobsQuery } from '../jobs/jobApiSlice';
import { 
  FiZap, FiBriefcase, FiUsers, FiStar, FiTrendingUp, FiInfo,
  FiCheckCircle, FiAlertCircle, FiRefreshCw, FiExternalLink,
  FiTarget, FiAward, FiThumbsUp
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const MatchScoreBadge = ({ score }) => {
  let colorClass = 'bg-slate-100 text-slate-600';
  let label = 'Low Match';
  
  if (score >= 80) {
    colorClass = 'bg-emerald-100 text-emerald-700';
    label = 'Excellent Match';
  } else if (score >= 60) {
    colorClass = 'bg-blue-100 text-blue-700';
    label = 'Good Match';
  } else if (score >= 40) {
    colorClass = 'bg-amber-100 text-amber-700';
    label = 'Fair Match';
  }
  
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${colorClass}`}>
      <FiZap size={14} />
      <span className="text-sm font-semibold">{Math.round(score)}%</span>
      <span className="text-xs opacity-75">{label}</span>
    </div>
  );
};

const SkillMatchBar = ({ matched, total, label }) => {
  const percentage = total > 0 ? (matched / total) * 100 : 0;
  
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-slate-600">{label}</span>
        <span className="text-sm font-medium text-slate-900">{matched}/{total}</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

const RecommendationsPage = () => {
  const [activeTab, setActiveTab] = useState('for-me'); // 'for-me' | 'for-recruiter'
  const [selectedJobId, setSelectedJobId] = useState(null);
  
  const { hasRole } = useKeycloakAuth();
  const isRecruiter = hasRole(['recruiter', 'company_rep', 'admin']);
  
  const { 
    data: jobRecommendationState, 
    isLoading: loadingJobs, 
    isError: errorJobs,
    refetch: refetchJobs 
  } = useGetJobRecommendationsQuery(undefined, {
    skip: activeTab !== 'for-me'
  });
  
  const { data: jobs } = useGetJobsQuery();
  
  const {
    data: candidateRecommendations,
    isLoading: loadingCandidates,
    isError: errorCandidates,
    refetch: refetchCandidates
  } = useGetCandidateRecommendationsQuery(selectedJobId, {
    skip: activeTab !== 'for-recruiter' || !selectedJobId
  });

  const handleRefresh = () => {
    if (activeTab === 'for-me') {
      refetchJobs();
    } else {
      refetchCandidates();
    }
  };

  const jobRecommendations = jobRecommendationState?.recommendations || [];
  const isProfileIncomplete = jobRecommendationState && jobRecommendationState.profileComplete === false;
  const missingFields = jobRecommendationState?.missingFields || [];

  return (
    <div className="w-full pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 to-pink-600 rounded-xl flex items-center justify-center text-white">
              <FiZap size={20} />
            </div>
            AI Recommendations
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Personalized matches powered by semantic analysis of your profile and documents
          </p>
        </div>
        <button 
          onClick={handleRefresh}
          className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition"
        >
          <FiRefreshCw size={16} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('for-me')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition ${
            activeTab === 'for-me'
              ? 'bg-purple-600 text-white shadow-md'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FiBriefcase size={16} />
          Jobs For You
        </button>
        
        {isRecruiter && (
          <button
            onClick={() => setActiveTab('for-recruiter')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition ${
              activeTab === 'for-recruiter'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FiUsers size={16} />
            Find Candidates
          </button>
        )}
      </div>

      {/* Jobs For Me Tab */}
      {activeTab === 'for-me' && (
        <div>
          {loadingJobs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-slate-200 rounded-xl" />
                    <div className="h-6 w-20 bg-slate-200 rounded-full" />
                  </div>
                  <div className="h-5 bg-slate-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-slate-100 rounded w-1/2 mb-4" />
                  <div className="space-y-2">
                    <div className="h-2 bg-slate-100 rounded" />
                    <div className="h-2 bg-slate-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : errorJobs ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-400">
                <FiAlertCircle size={32} />
              </div>
              <p className="text-slate-700 font-semibold">Failed to load recommendations</p>
              <button 
                onClick={refetchJobs}
                className="px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition"
              >
                Try Again
              </button>
            </div>
          ) : isProfileIncomplete ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-400">
                <FiAlertCircle size={36} />
              </div>
              <p className="text-slate-700 font-semibold text-lg">Complete your profile first</p>
              <p className="text-slate-400 text-sm text-center max-w-xl">
                Recommendations will appear once your profile is complete. Missing items: {missingFields.join(', ')}.
              </p>
              <div className="flex gap-3">
                <Link 
                  to="/profile"
                  className="px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition"
                >
                  Complete Profile
                </Link>
                <Link 
                  to="/resume"
                  className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-50 transition"
                >
                  Upload Resume
                </Link>
              </div>
            </div>
          ) : !jobRecommendations || jobRecommendations.length === 0 ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-400">
                <FiStar size={36} />
              </div>
              <p className="text-slate-700 font-semibold text-lg">No recommendations yet</p>
              <p className="text-slate-400 text-sm text-center max-w-sm">
                Your profile is complete, but there are no strong job matches yet.
              </p>
              <Link 
                to="/jobs"
                className="px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition"
              >
                Browse Jobs
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobRecommendations.map((rec) => (
                <div 
                  key={rec.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-all"
                >
                  {/* Header with Score */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                        <FiBriefcase size={22} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{rec.job_offers?.title || 'Unknown Position'}</h3>
                        <p className="text-sm text-slate-500">{rec.job_offers?.companies?.name || 'Unknown Company'}</p>
                      </div>
                    </div>
                    <MatchScoreBadge score={rec.score * 100} />
                  </div>

                  {/* Explanation */}
                  {rec.explanation && (
                    <p className="text-sm text-slate-600 mb-4 bg-slate-50 p-3 rounded-xl">
                      <FiInfo size={14} className="inline mr-1.5 text-purple-500" />
                      {rec.explanation}
                    </p>
                  )}

                  {/* Skill Matches */}
                  {rec.breakdown_json && (
                    <div className="mb-4">
                      <SkillMatchBar 
                        matched={rec.breakdown_json.skills_matched || 0}
                        total={rec.breakdown_json.skills_required || 0}
                        label="Skills Match"
                      />
                      {rec.breakdown_json.soft_skills_matched !== undefined && (
                        <SkillMatchBar 
                          matched={rec.breakdown_json.soft_skills_matched || 0}
                          total={rec.breakdown_json.soft_skills_required || 0}
                          label="Soft Skills Match"
                        />
                      )}
                    </div>
                  )}

                  {/* Job Details */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {rec.job_offers?.work_mode && (
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg font-medium">
                        {rec.job_offers.work_mode}
                      </span>
                    )}
                    {rec.job_offers?.experience_level && (
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg font-medium">
                        {rec.job_offers.experience_level}
                      </span>
                    )}
                    {rec.job_offers?.location && (
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-xs rounded-lg font-medium">
                        {rec.job_offers.location}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to="/jobs"
                      className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition text-center"
                    >
                      View Job
                    </Link>
                    <button className="p-2.5 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition">
                      <FiThumbsUp size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Find Candidates Tab (Recruiters) */}
      {activeTab === 'for-recruiter' && isRecruiter && (
        <div>
          {/* Job Selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              <FiTarget className="inline mr-1.5" />
              Select a job posting to find matching candidates
            </label>
            <select
              value={selectedJobId || ''}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30"
            >
              <option value="">Select a job...</option>
              {jobs?.items?.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} - {job.companies?.name}
                </option>
              ))}
            </select>
          </div>

          {/* Candidates List */}
          {selectedJobId ? (
            loadingCandidates ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-200 rounded-full" />
                    <div className="flex-1">
                      <div className="h-5 bg-slate-200 rounded w-1/3 mb-2" />
                      <div className="h-4 bg-slate-100 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : errorCandidates ? (
              <div className="flex flex-col items-center py-16 gap-4">
                <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-400">
                  <FiAlertCircle size={32} />
                </div>
                <p className="text-slate-700 font-semibold">Failed to load candidates</p>
                <button 
                  onClick={refetchCandidates}
                  className="px-5 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition"
                >
                  Try Again
                </button>
              </div>
            ) : !candidateRecommendations || candidateRecommendations.length === 0 ? (
              <div className="flex flex-col items-center py-16 gap-4">
                <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                  <FiUsers size={36} />
                </div>
                <p className="text-slate-700 font-semibold">No matching candidates found</p>
                <p className="text-slate-400 text-sm">Try adjusting the job requirements or check back later</p>
              </div>
            ) : (
              <div className="space-y-4">
                {candidateRecommendations.map((rec) => (
                  <div 
                    key={rec.id}
                    className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center text-white text-xl font-semibold">
                          {rec.users?.profiles?.first_name?.[0] || rec.users?.username?.[0] || '?'}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {rec.users?.profiles?.first_name} {rec.users?.profiles?.last_name}
                          </h3>
                          <p className="text-sm text-slate-500">{rec.users?.profiles?.headline || rec.users?.username}</p>
                          
                          {/* Skills */}
                          {rec.users?.user_skills?.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {rec.users.user_skills.slice(0, 5).map((skill, idx) => (
                                <span 
                                  key={idx}
                                  className="px-2 py-0.5 bg-purple-50 text-purple-700 text-xs rounded-lg"
                                >
                                  {skill.skills?.name}
                                </span>
                              ))}
                              {rec.users.user_skills.length > 5 && (
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-lg">
                                  +{rec.users.user_skills.length - 5}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-tr from-purple-500 to-pink-500 rounded-2xl flex flex-col items-center justify-center text-white mb-2">
                          <span className="text-lg font-bold">{Math.round(rec.score * 100)}%</span>
                        </div>
                        <span className="text-xs text-slate-500">Match Score</span>
                      </div>
                    </div>

                    {/* Explanation */}
                    {rec.explanation && (
                      <div className="mt-4 p-3 bg-slate-50 rounded-xl">
                        <p className="text-sm text-slate-600">
                          <FiAward size={14} className="inline mr-1.5 text-purple-500" />
                          {rec.explanation}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
                      <Link
                        to="/messages"
                        className="flex items-center justify-center gap-2 flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition"
                      >
                        Contact Candidate
                      </Link>
                      <button className="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition text-sm font-medium">
                        View Profile
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="w-20 h-20 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-400">
                <FiTarget size={36} />
              </div>
              <p className="text-slate-700 font-semibold text-lg">Select a job posting</p>
              <p className="text-slate-400 text-sm">Choose a job from the dropdown to find matching candidates</p>
            </div>
          )}
        </div>
      )}

      {/* Info Card */}
      <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100 p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 flex-shrink-0">
            <FiTrendingUp size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">How AI Matching Works</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our recommendation engine uses semantic vector similarity powered by pgvector. 
              It analyzes your skills, experience, documents, and profile to find the best matches 
              based on meaning rather than just keywords. The more complete your profile, 
              the better the recommendations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationsPage;
