import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetProjectDetailQuery, useJoinProjectMutation } from './projectApiSlice';
import { useGetMeQuery } from '../users/userApiSlice';
import {
  FiBriefcase, FiUsers, FiCalendar, FiMapPin, FiExternalLink,
  FiPlus, FiSend, FiClock, FiCheckCircle, FiAlertCircle,
  FiArrowLeft, FiStar, FiGitBranch, FiTag
} from 'react-icons/fi';
import { format } from 'date-fns';

const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  
  const { data: project, isLoading, error } = useGetProjectDetailQuery(id);
  const { data: currentUser } = useGetMeQuery();
  const [joinProject, { isLoading: isJoining }] = useJoinProjectMutation();

  const handleJoinRequest = async () => {
    if (!requestMessage.trim()) {
      alert('Please include a message with your join request');
      return;
    }

    try {
      await joinProject({
        projectId: id,
        message: requestMessage
      }).unwrap();
      
      setShowRequestModal(false);
      setRequestMessage('');
      alert('Join request sent successfully!');
    } catch (error) {
      console.error('Failed to send join request:', error);
      alert('Failed to send join request. Please try again.');
    }
  };

  const isOwner = currentUser?.id === project?.created_by;
  const isMember = project?.members?.some(member => member.user_id === currentUser?.id);
  const hasRequested = project?.join_requests?.some(request => request.user_id === currentUser?.id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-72">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex flex-col items-center justify-center h-72">
        <div className="text-4xl mb-4">🚫</div>
        <h2 className="text-xl font-semibold text-slate-800 mb-2">Project Not Found</h2>
        <p className="text-slate-500">The project you're looking for doesn't exist or you don't have access to it.</p>
        <button
          onClick={() => navigate('/dashboard/projects')}
          className="mt-4 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard/projects')}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition"
            >
              <FiArrowLeft size={20} />
              Back to Projects
            </button>
            
            <div className="flex items-center gap-3">
              {isOwner ? (
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
                  Edit Project
                </button>
              ) : isMember ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-medium">
                  <FiCheckCircle size={16} />
                  Member
                </div>
              ) : hasRequested ? (
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-700 rounded-lg font-medium">
                  <FiClock size={16} />
                  Request Sent
                </div>
              ) : (
                <button
                  onClick={() => setShowRequestModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  <FiPlus size={16} />
                  Request to Join
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Project Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Project Header */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 mb-2">{project.title}</h1>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      project.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                      project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {project.status}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiUsers size={14} />
                      {project.members?.length || 0} members
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                    project.visibility === 'public' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {project.visibility}
                  </div>
                </div>
              </div>

              <p className="text-slate-600 leading-relaxed mb-6">{project.description}</p>

              {/* Project Links */}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition"
                >
                  <FiGitBranch size={16} />
                  View on GitHub
                  <FiExternalLink size={14} />
                </a>
              )}

              {/* Tags */}
              {project.tags && project.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {project.tags.map((tag, index) => (
                    <span key={index} className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium">
                      <FiTag size={12} />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Required Skills */}
            {project.required_skills && project.required_skills.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <FiStar className="text-amber-500" />
                  Required Skills
                </h3>
                <div className="space-y-3">
                  {project.required_skills.map((skill, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                      <div>
                        <h4 className="font-semibold text-slate-900">{skill.name}</h4>
                        <p className="text-sm text-slate-600">{skill.description}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        skill.level === 'beginner' ? 'bg-green-100 text-green-700' :
                        skill.level === 'intermediate' ? 'bg-blue-100 text-blue-700' :
                        skill.level === 'advanced' ? 'bg-purple-100 text-purple-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {skill.level}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress Items */}
            {project.progress_items && project.progress_items.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Progress Items</h3>
                <div className="space-y-3">
                  {project.progress_items.map((item, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        item.status === 'completed' ? 'bg-emerald-500 text-white' :
                        item.status === 'in_progress' ? 'bg-blue-500 text-white' :
                        'bg-slate-300 text-slate-700'
                      }`}>
                        {item.status === 'completed' ? '✓' : 
                         item.status === 'in_progress' ? '→' : '○'}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900">{item.title}</h4>
                        <p className="text-sm text-slate-600">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Project Info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Project Info</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Created</p>
                  <p className="font-medium text-slate-900">
                    {format(new Date(project.created_at), 'MMM dd, yyyy')}
                  </p>
                </div>
                
                {project.deadline && (
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Deadline</p>
                    <p className="font-medium text-slate-900">
                      {format(new Date(project.deadline), 'MMM dd, yyyy')}
                    </p>
                  </div>
                )}
                
                {project.location && (
                  <div>
                    <p className="text-sm text-slate-500 mb-1">Location</p>
                    <p className="font-medium text-slate-900 flex items-center gap-1">
                      <FiMapPin size={14} />
                      {project.location}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Team Members */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Team Members</h3>
              <div className="space-y-3">
                {project.members && project.members.length > 0 ? (
                  project.members.map((member, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                        {member.users?.profiles?.first_name?.charAt(0) || 
                         member.users?.profiles?.last_name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">
                          {member.users?.profiles ? 
                            `${member.users.profiles.first_name} ${member.users.profiles.last_name}` : 
                            member.users?.username || 'Unknown User'
                          }
                        </p>
                        <p className="text-sm text-slate-500">{member.project_roles?.title}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 text-center py-4">No team members yet</p>
                )}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-600">Project created</p>
                    <p className="text-xs text-slate-400">
                      {format(new Date(project.created_at), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Join Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Request to Join Project</h3>
            <p className="text-slate-600 mb-4">
              Send a message to the project owner explaining why you'd like to join "{project.title}".
            </p>
            <textarea
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Introduce yourself and explain how you can contribute to this project..."
              className="w-full h-32 p-3 border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              rows={4}
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowRequestModal(false)}
                className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleJoinRequest}
                disabled={isJoining || !requestMessage.trim()}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isJoining ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <FiSend size={16} />
                    Send Request
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetailPage;
