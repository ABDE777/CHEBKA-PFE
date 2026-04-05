import React, { useState } from 'react';
import { FiBriefcase, FiMapPin, FiClock, FiUsers, FiCheck, FiLoader } from 'react-icons/fi';
import { useApplyForJobMutation } from '../jobApiSlice';

const WORK_MODE_COLORS = {
  remote: 'bg-emerald-50 text-emerald-700',
  hybrid: 'bg-blue-50 text-blue-700',
  onsite: 'bg-slate-100 text-slate-600',
};

const EXP_COLORS = {
  junior: 'bg-yellow-50 text-yellow-700',
  mid: 'bg-orange-50 text-orange-700',
  senior: 'bg-red-50 text-red-700',
  lead: 'bg-purple-50 text-purple-700',
};

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
};

const JobCard = ({ job, onSelect, isSelected, hasApplied }) => {
  const [applied, setApplied] = useState(false);
  const [applyForJob, { isLoading }] = useApplyForJobMutation();

  const handleApply = async (e) => {
    e.stopPropagation();
    if (job.application_url) {
      window.open(job.application_url, '_blank', 'noopener,noreferrer');
      return;
    }

    try {
      await applyForJob({ jobId: job.id, coverLetter: '' }).unwrap();
      setApplied(true);
    } catch (err) {
      console.error('Application failed:', err);
      alert(err?.data?.message || 'Failed to submit application.');
    }
  };

  const company = job.companies;
  const companyName = company?.name || 'Independent';
  const companyInitial = companyName.charAt(0).toUpperCase();

  return (
    <article
      onClick={() => onSelect(job)}
      className={`bg-white rounded-2xl border transition-all duration-200 cursor-pointer p-5 hover:shadow-md ${
        isSelected
          ? 'border-blue-400 shadow-md ring-2 ring-blue-500/20'
          : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Company Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm">
            {companyInitial}
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">{companyName}</p>
            <h3 className="text-base font-bold text-slate-900 leading-tight mt-0.5 line-clamp-1">
              {job.title}
            </h3>
          </div>
        </div>
        <span className="text-xs text-slate-400 whitespace-nowrap flex-shrink-0 flex items-center gap-1">
          <FiClock size={11} /> {timeAgo(job.created_at)}
        </span>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {job.work_mode && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${WORK_MODE_COLORS[job.work_mode] || 'bg-slate-100 text-slate-600'}`}>
            {job.work_mode}
          </span>
        )}
        {job.experience_level && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${EXP_COLORS[job.experience_level] || 'bg-slate-100 text-slate-600'}`}>
            {job.experience_level}
          </span>
        )}
        {job.status && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
            job.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
          }`}>
            {job.status}
          </span>
        )}
      </div>

      {/* Description preview */}
      {job.description && (
        <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed">
          {job.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          {job.location && (
            <span className="flex items-center gap-1"><FiMapPin size={12} /> {job.location}</span>
          )}
          {job._count?.job_applications !== undefined && (
            <span className="flex items-center gap-1"><FiUsers size={12} /> {job._count.job_applications} applied</span>
          )}
        </div>

        <button
          onClick={handleApply}
          disabled={applied || hasApplied || isLoading || job.status !== 'published'}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            applied || hasApplied
              ? 'bg-emerald-50 text-emerald-600 cursor-default'
              : job.status !== 'published'
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm active:scale-95'
          }`}
        >
          {isLoading ? (
            <FiLoader size={14} className="animate-spin" />
          ) : applied || hasApplied ? (
            <><FiCheck size={14} /> Applied</>
          ) : (
            job.application_url ? 'Open Application' : 'Apply Now'
          )}
        </button>
      </div>
    </article>
  );
};

export default JobCard;
