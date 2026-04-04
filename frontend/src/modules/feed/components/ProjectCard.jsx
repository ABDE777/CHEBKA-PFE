import React, { useState } from 'react';
import { FiHeart, FiMessageSquare, FiExternalLink, FiUser, FiClock } from 'react-icons/fi';
import { useToggleLikeMutation } from '../feedApiSlice';

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

const ProjectCard = ({ project }) => {
  const [localLiked, setLocalLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(project._count?.project_likes ?? 0);
  const [toggleLike] = useToggleLikeMutation();

  const owner = project.users;
  const profile = owner?.profiles;
  const fullName = profile
    ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || owner.username
    : 'Unknown';
  const avatar = fullName.charAt(0).toUpperCase();
  const coverImage = project.project_images?.[0]?.url;

  const handleLike = async () => {
    // Optimistic UI
    setLocalLiked((v) => !v);
    setLikeCount((c) => (localLiked ? c - 1 : c + 1));
    try {
      await toggleLike(project.id).unwrap();
    } catch {
      // Revert on error
      setLocalLiked((v) => !v);
      setLikeCount((c) => (localLiked ? c + 1 : c - 1));
    }
  };

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden group">
      {/* Cover Image */}
      {coverImage ? (
        <img src={coverImage} alt={project.title} className="w-full h-44 object-cover" />
      ) : (
        <div className="w-full h-44 bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 flex items-center justify-center">
          <span className="text-white text-5xl font-extrabold opacity-30">
            {project.title?.charAt(0)?.toUpperCase()}
          </span>
        </div>
      )}

      <div className="p-5">
        {/* Author Row */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm flex-shrink-0">
            {avatar}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800 leading-none">{fullName}</p>
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <FiClock size={11} /> {timeAgo(project.created_at)}
            </p>
          </div>

          {/* Visibility badge */}
          <span className={`ml-auto text-xs font-medium px-2.5 py-1 rounded-full ${
            project.visibility === 'public'
              ? 'bg-emerald-50 text-emerald-600'
              : 'bg-amber-50 text-amber-600'
          }`}>
            {project.visibility}
          </span>
        </div>

        {/* Title + Description */}
        <h3 className="text-lg font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors line-clamp-2">
          {project.title}
        </h3>
        {project.description && (
          <p className="text-slate-500 text-sm leading-relaxed line-clamp-3 mb-4">
            {project.description}
          </p>
        )}

        {/* Status tag */}
        <div className="flex items-center gap-2 mb-4">
          <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${
            project.status === 'published' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
          }`}>
            {project.status}
          </span>
        </div>

        {/* Actions Row */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                localLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
              }`}
            >
              <FiHeart className={localLiked ? 'fill-current' : ''} size={17} />
              <span>{likeCount}</span>
            </button>

            <button className="flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-blue-500 transition-colors">
              <FiMessageSquare size={17} />
              <span>{project._count?.project_comments ?? 0}</span>
            </button>
          </div>

          <button className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors">
            View Project <FiExternalLink size={13} />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProjectCard;
