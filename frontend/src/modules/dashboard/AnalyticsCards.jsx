import React from 'react';
import {
    FiTrendingUp,
    FiTarget,
    FiAward,
    FiBriefcase,
    FiUsers,
    FiFileText,
    FiCheckCircle,
    FiArrowUpRight,
    FiArrowDownRight
} from 'react-icons/fi';

/**
 * Analytics Card Component
 * Displays key metrics with trend indicators
 */
export const AnalyticsCard = ({
    title,
    value,
    trend,
    trendValue,
    icon: Icon,
    color = 'blue',
    subtitle
}) => {
    const colorClasses = {
        blue: 'from-blue-500 to-blue-600',
        green: 'from-green-500 to-green-600',
        purple: 'from-purple-500 to-purple-600',
        orange: 'from-orange-500 to-orange-600',
        pink: 'from-pink-500 to-pink-600',
    };

    const bgColors = {
        blue: 'bg-blue-50',
        green: 'bg-green-50',
        purple: 'bg-purple-50',
        orange: 'bg-orange-50',
        pink: 'bg-pink-50',
    };

    const textColors = {
        blue: 'text-blue-600',
        green: 'text-green-600',
        purple: 'text-purple-600',
        orange: 'text-orange-600',
        pink: 'text-pink-600',
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 ${bgColors[color]} rounded-xl flex items-center justify-center ${textColors[color]}`}>
                    <Icon size={24} />
                </div>
                {trend && (
                    <div className={`flex items-center gap-1 text-sm font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'
                        }`}>
                        {trend === 'up' ? <FiArrowUpRight size={16} /> : <FiArrowDownRight size={16} />}
                        {trendValue}
                    </div>
                )}
            </div>

            <div className="space-y-1">
                <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
                <p className="text-sm font-medium text-slate-600">{title}</p>
                {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
            </div>
        </div>
    );
};

/**
 * Profile Completeness Progress Bar
 */
export const ProfileProgress = ({ score, missingFields = [] }) => {
    const percentage = Math.round(score * 100);

    const getColor = () => {
        if (percentage >= 80) return 'bg-green-500';
        if (percentage >= 60) return 'bg-blue-500';
        if (percentage >= 40) return 'bg-orange-500';
        return 'bg-red-500';
    };

    const getLabel = () => {
        if (percentage >= 80) return 'Excellent';
        if (percentage >= 60) return 'Good';
        if (percentage >= 40) return 'Fair';
        return 'Needs Work';
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Profile Completeness</h3>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getColor()} text-white`}>
                    {getLabel()}
                </span>
            </div>

            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-600">Progress</span>
                    <span className="text-sm font-semibold text-slate-900">{percentage}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                    <div
                        className={`h-full ${getColor()} transition-all duration-500 ease-out`}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>

            {missingFields.length > 0 && (
                <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-700">Missing Fields:</p>
                    <div className="flex flex-wrap gap-2">
                        {missingFields.slice(0, 5).map((field, idx) => (
                            <span
                                key={idx}
                                className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs"
                            >
                                {field}
                            </span>
                        ))}
                        {missingFields.length > 5 && (
                            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs">
                                +{missingFields.length - 5} more
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

/**
 * Recommendation Score Breakdown
 */
export const ScoreBreakdown = ({ breakdown }) => {
    if (!breakdown) return null;

    const scores = [
        { label: 'Skills', score: breakdown.skills?.score || 0, icon: FiTarget },
        { label: 'Experience', score: breakdown.experience?.score || 0, icon: FiBriefcase },
        { label: 'Semantic', score: breakdown.semantic?.score || 0, icon: FiFileText },
        { label: 'Recency', score: breakdown.recency?.score || 0, icon: FiTrendingUp },
        { label: 'Quality', score: breakdown.profile_quality?.score || 0, icon: FiAward },
    ];

    return (
        <div className="space-y-3">
            {scores.map(({ label, score, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                        <Icon size={16} />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-slate-700">{label}</span>
                            <span className="text-sm font-semibold text-slate-900">
                                {Math.round(score * 100)}%
                            </span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                                style={{ width: `${score * 100}%` }}
                            />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

/**
 * Stats Grid Component
 */
export const StatsGrid = ({ stats }) => {
    const defaultStats = [
        {
            title: 'Total Applications',
            value: stats.totalApplications || 0,
            trend: stats.applicationsTrend,
            trendValue: stats.applicationsTrendValue,
            icon: FiBriefcase,
            color: 'blue',
        },
        {
            title: 'Profile Score',
            value: `${Math.round((stats.profileScore || 0) * 100)}%`,
            trend: stats.profileTrend,
            trendValue: stats.profileTrendValue,
            icon: FiAward,
            color: 'green',
            subtitle: 'Completeness',
        },
        {
            title: 'Job Matches',
            value: stats.jobMatches || 0,
            trend: stats.matchesTrend,
            trendValue: stats.matchesTrendValue,
            icon: FiCheckCircle,
            color: 'purple',
            subtitle: 'Recommended jobs',
        },
        {
            title: 'Connections',
            value: stats.connections || 0,
            trend: stats.connectionsTrend,
            trendValue: stats.connectionsTrendValue,
            icon: FiUsers,
            color: 'orange',
            subtitle: 'Network size',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {defaultStats.map((stat, idx) => (
                <AnalyticsCard key={idx} {...stat} />
            ))}
        </div>
    );
};

/**
 * Loading Skeleton for Analytics Cards
 */
export const AnalyticsSkeleton = () => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
                    <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-slate-200 rounded-xl" />
                        <div className="w-16 h-6 bg-slate-200 rounded" />
                    </div>
                    <div className="space-y-2">
                        <div className="w-24 h-8 bg-slate-200 rounded" />
                        <div className="w-32 h-4 bg-slate-200 rounded" />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AnalyticsCard;
