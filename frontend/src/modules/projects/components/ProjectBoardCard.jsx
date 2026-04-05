import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiHeart, FiMessageSquare, FiUsers, FiGlobe, FiLock, FiClock, FiArrowRight } from 'react-icons/fi';
import { useToggleProjectLikeMutation } from '../projectApiSlice';

const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
};

const STATUS_STYLES = {
  published: 'bg-emerald-50 text-emerald-700',
  draft: 'bg-slate-100 text-slate-500',
  archived: 'bg-amber-50 text-amber-700',
};

const ProjectBoardCard = ({ project, onSelect }) => {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(project._count?.project_likes ?? 0);
  const [toggleLike] = useToggleProjectLikeMutation();

  const owner = project.users;
  const profile = owner?.profiles;
  const fullName =
    profile
      ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || owner.username
      : (owner?.username || 'Unknown');

  const cover = project.project_images?.[0]?.url;
  const commentCount = project._count?.project_comments ?? 0;

  const handleLike = async (e) => {
    e.stopPropagation();
    setLiked((v) => !v);
    setLikeCount((c) => (liked ? c - 1 : c + 1));
    try {
      await toggleLike(project.id).unwrap();
    } catch {
      setLiked((v) => !v);
      setLikeCount((c) => (liked ? c + 1 : c - 1));
    }
  };

  return (
    <article
      onClick={() => {
        onSelect?.(project);
        navigate(`/projects/${project.id}`);
      }}
      className="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all duration-300 overflow-hidden cursor-pointer"
    >
      {/* Cover */}
      {cover ? (
        <img src={cover} alt={project.title} className="w-full h-40 object-cover" />
      ) : (
        <div className="w-full h-40 bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <span className="text-white text-6xl font-extrabold opacity-20 select-none z-0 group-hover:scale-110 transition-transform duration-500">
            {project.title?.charAt(0)?.toUpperCase()}
          </span>
          <div className="absolute bottom-3 right-3 flex items-center gap-1 text-white/80 text-xs">
            {project.visibility === 'public' ? <FiGlobe size={12} /> : <FiLock size={12} />}
            <span className="capitalize">{project.visibility}</span>
          </div>
        </div>
      )}

      <div className="p-5">
        {/* Status + Time */}
        <div className="flex items-center justify-between mb-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_STYLES[project.status] || 'bg-slate-100 text-slate-500'}`}>
            {project.status}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <FiClock size={11} /> {timeAgo(project.created_at)}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {project.title}
        </h3>

        {/* Description */}
        {project.description && (
          <p className="text-slate-500 text-sm line-clamp-2 mb-4 leading-relaxed">
            {project.description}
          </p>
        )}

        {/* Owner */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
            {fullName.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs text-slate-500 truncate">{fullName}</span>
        </div>

        {/* Actions Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                liked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
              }`}
            >
              <FiHeart className={liked ? 'fill-current' : ''} size={16} />
              <span>{likeCount}</span>
            </button>
            <span className="flex items-center gap-1.5 text-sm text-slate-400">
              <FiMessageSquare size={16} />
              <span>{commentCount}</span>
            </span>
          </div>
          <button className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition group-hover:gap-2">
            View <FiArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProjectBoardCard;
