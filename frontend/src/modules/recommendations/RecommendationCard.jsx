import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FiBriefcase,
    FiMapPin,
    FiBuilding,
    FiCalendar,
    FiDollarSign,
    FiChevronDown,
    FiChevronUp,
    FiExternalLink,
    FiStar,
    FiTarget
} from 'react-icons/fi';
import { ScoreBreakdown } from './AnalyticsCards';

/**
 * Recommendation Card Component
 * Displays a single job/project recommendation with score breakdown
 */
export const RecommendationCard = ({ recommendation, type = 'job' }) => {
    const [expanded, setExpanded] = useState(false);
    const { score, explanation, breakdown_json, job_offers: job, project } = recommendation;

    const item = job || project || {};
    const percentage = Math.round(score * 100);

    const getScoreColor = () => {
        if (percentage >= 80) return 'from-green-400 to-green-600';
        if (percentage >= 60) return 'from-blue-400 to-blue-600';
        if (percentage >= 40) return 'from-orange-400 to-orange-600';
        return 'from-red-400 to-red-600';
    };

    const getScoreBgColor = () => {
        if (percentage >= 80) return 'bg-green-50 border-green-200';
        if (percentage >= 60) return 'bg-blue-50 border-blue-200';
        if (percentage >= 40) return 'bg-orange-50 border-orange-200';
        return 'bg-red-50 border-red-200';
    };

    return (
        <div className={`rounded-2xl border-2 ${getScoreBgColor()} p-6 hover:shadow-lg transition-all duration-300`}>
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                        {item.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                        {item.companies && (
                            <div className="flex items-center gap-1">
                                <FiBuilding size={14} />
                                <span>{item.companies.name}</span>
                            </div>
                        )}
                        {item.location && (
                            <div className="flex items-center gap-1">
                                <FiMapPin size={14} />
                                <span>{item.location}</span>
                            </div>
                        )}
                        {item.created_at && (
                            <div className="flex items-center gap-1">
                                <FiCalendar size={14} />
                                <span>{new Date(item.created_at).toLocaleDateString()}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Score Badge */}
                <div className="flex flex-col items-center gap-2 ml-4">
                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${getScoreColor()} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                        {percentage}%
                    </div>
                    <span className="text-xs font-medium text-slate-600">Match</span>
                </div>
            </div>

            {/* Explanation */}
            <div className="mb-4 p-4 bg-white rounded-xl border border-slate-200">
                <div className="flex items-start gap-2">
                    <FiStar className="text-yellow-500 flex-shrink-0 mt-0.5" size={16} />
                    <p className="text-sm text-slate-700">{explanation}</p>
                </div>
            </div>

            {/* Tags/Skills */}
            {breakdown_json?.skills?.matched_names && breakdown_json.skills.matched_names.length > 0 && (
                <div className="mb-4">
                    <p className="text-sm font-medium text-slate-700 mb-2">Matched Skills:</p>
                    <div className="flex flex-wrap gap-2">
                        {breakdown_json.skills.matched_names.map((skill, idx) => (
                            <span
                                key={idx}
                                className="px-3 py-1 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm"
                            >
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Expandable Breakdown */}
            <div className="border-t border-slate-200 pt-4">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                    {expanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                    {expanded ? 'Hide' : 'Show'} Score Breakdown
                </button>

                {expanded && breakdown_json && (
                    <div className="mt-4 p-4 bg-white rounded-xl border border-slate-200">
                        <ScoreBreakdown breakdown={breakdown_json} />
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex items-center gap-3">
                <Link
                    to={`/${type === 'job' ? 'jobs' : 'projects'}/${item.id}`}
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                    View Details
                    <FiExternalLink size={16} />
                </Link>
                {type === 'job' && (
                    <button className="px-4 py-2.5 border-2 border-slate-200 text-slate-700 rounded-xl font-medium hover:border-blue-600 hover:text-blue-600 transition-colors">
                        Save
                    </button>
                )}
            </div>
        </div>
    );
};

/**
 * Recommendations List Component
 */
export const RecommendationsList = ({ recommendations, type = 'job', isLoading }) => {
    if (isLoading) {
        return <RecommendationsSkeleton />;
    }

    if (!recommendations || recommendations.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center">
                    <FiTarget size={48} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">No recommendations yet</h3>
                <p className="text-slate-600 mb-4">Complete your profile to get personalized recommendations</p>
                <Link
                    to="/profile"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
                >
                    Complete Profile
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900">
                    {type === 'job' ? 'Job' : 'Project'} Recommendations
                </h2>
                <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                    {recommendations.length} matches
                </span>
            </div>

            <div className="grid gap-6">
                {recommendations.map((rec, idx) => (
                    <RecommendationCard key={rec.id || idx} recommendation={rec} type={type} />
                ))}
            </div>
        </div>
    );
};

/**
 * Loading Skeleton
 */
export const RecommendationsSkeleton = () => {
    return (
        <div className="space-y-6">
            {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl border-2 border-slate-200 p-6 animate-pulse">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex-1 space-y-2">
                            <div className="w-48 h-6 bg-slate-200 rounded" />
                            <div className="w-32 h-4 bg-slate-200 rounded" />
                        </div>
                        <div className="w-16 h-16 bg-slate-200 rounded-full" />
                    </div>
                    <div className="w-full h-16 bg-slate-200 rounded-xl mb-4" />
                    <div className="flex gap-2 mb-4">
                        {[1, 2, 3].map((j) => (
                            <div key={j} className="w-20 h-8 bg-slate-200 rounded-lg" />
                        ))}
                    </div>
                    <div className="flex gap-3">
                        <div className="flex-1 h-10 bg-slate-200 rounded-xl" />
                        <div className="w-24 h-10 bg-slate-200 rounded-xl" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default RecommendationCard;
