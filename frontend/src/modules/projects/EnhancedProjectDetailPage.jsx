import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetProjectDetailQuery, useJoinProjectMutation } from './projectApiSlice';
import { useGetMeQuery } from '../users/userApiSlice';
import {
  FiBriefcase, FiUsers, FiCalendar, FiMapPin, FiExternalLink,
  FiPlus, FiSend, FiClock, FiCheckCircle, FiAlertCircle,
  FiArrowLeft, FiStar, FiGitBranch, FiTag, FiTrendingUp,
  FiMessageSquare, FiFolder, FiDollarSign, FiVideo,
  FiBarChart2, FiActivity, FiEdit, FiTrash2, FiDownload,
  FiUpload, FiEye, FiEyeOff, FiLock, FiUnlock
} from 'react-icons/fi';
import { format } from 'date-fns';

const EnhancedProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // State management
  const [activeTab, setActiveTab] = useState('overview');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showDiscussionModal, setShowDiscussionModal] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [showInterviewModal, setShowInterviewModal] = useState(false);

  // API calls
  const { data: project, isLoading, error } = useGetProjectDetailQuery(id);
  const { data: currentUser } = useGetMeQuery();
  const [joinProject, { isLoading: isJoining }] = useJoinProjectMutation();

  // Derived state
  const isOwner = currentUser?.id === project?.created_by;
  const isMember = project?.members?.some(member => member.user_id === currentUser?.id);
  const hasRequested = project?.join_requests?.some(request => request.user_id === currentUser?.id);
  const canManageProject = isOwner || project?.members?.find(m => m.user_id === currentUser?.id && m.permission_level === 'admin');

  // Calculate project statistics
  const calculateStats = () => {
    if (!project) return {};

    const totalTasks = project.tasks?.length || 0;
    const completedTasks = project.tasks?.filter(t => t.status === 'completed').length || 0;
    const inProgressTasks = project.tasks?.filter(t => t.status === 'in_progress').length || 0;
    const totalBudget = project.budget?.reduce((sum, b) => sum + Number(b.allocated_amount), 0) || 0;
    const spentBudget = project.budget?.reduce((sum, b) => sum + Number(b.spent_amount), 0) || 0;

    return {
      taskProgress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      totalTasks,
      completedTasks,
      inProgressTasks,
      budgetUsage: totalBudget > 0 ? Math.round((spentBudget / totalBudget) * 100) : 0,
      totalBudget,
      spentBudget,
      remainingBudget: totalBudget - spentBudget,
    };
  };

  const stats = calculateStats();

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
          onClick={() => navigate('/projects')}
          className="mt-4 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Enhanced Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="w-full py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/projects')}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition"
            >
              <FiArrowLeft size={20} />
              Back to Projects
            </button>
            
            <div className="flex items-center gap-3">
              {isOwner ? (
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
                  <FiEdit size={16} className="mr-2" />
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
      <div className="w-full py-8">
        {/* Progress Overview */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-900">Project Progress</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Overall Progress:</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-slate-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${stats.taskProgress}%` }}
                  ></div>
                </div>
                <span className="text-sm font-semibold text-slate-700">{stats.taskProgress}%</span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-2xl font-bold text-blue-600">{stats.totalTasks}</div>
              <div className="text-sm text-slate-600">Total Tasks</div>
            </div>
            <div className="text-center p-4 bg-emerald-50 rounded-xl">
              <div className="text-2xl font-bold text-emerald-600">{stats.completedTasks}</div>
              <div className="text-sm text-slate-600">Completed</div>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-xl">
              <div className="text-2xl font-bold text-amber-600">{stats.inProgressTasks}</div>
              <div className="text-sm text-slate-600">In Progress</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-2xl font-bold text-purple-600">{stats.taskProgress}%</div>
              <div className="text-sm text-slate-600">Completion Rate</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl shadow-sm mb-6">
          <div className="flex border-b border-slate-200">
            {[
              { id: 'overview', label: 'Overview', icon: FiBriefcase },
              { id: 'tasks', label: 'Tasks', icon: FiCheckCircle },
              { id: 'discussions', label: 'Discussions', icon: FiMessageSquare },
              { id: 'files', label: 'Files', icon: FiFolder },
              { id: 'budget', label: 'Budget', icon: FiDollarSign },
              { id: 'interviews', label: 'Interviews', icon: FiVideo },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-slate-500 hover:text-slate-700 border-b-2 border-transparent hover:border-slate-300'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          {activeTab === 'overview' && (
            <ProjectOverview project={project} stats={stats} />
          )}
          {activeTab === 'tasks' && (
            <TasksSection 
              project={project} 
              currentUser={currentUser}
              canManage={canManageProject}
              onTaskCreate={() => setShowTaskModal(true)}
            />
          )}
          {activeTab === 'discussions' && (
            <DiscussionsSection 
              project={project} 
              currentUser={currentUser}
              onDiscussionCreate={() => setShowDiscussionModal(true)}
            />
          )}
          {activeTab === 'files' && (
            <FilesSection 
              project={project} 
              currentUser={currentUser}
              onFileUpload={() => setShowFileModal(true)}
            />
          )}
          {activeTab === 'budget' && (
            <BudgetSection 
              project={project} 
              currentUser={currentUser}
              canManage={canManageProject}
            />
          )}
          {activeTab === 'interviews' && (
            <InterviewsSection 
              project={project} 
              currentUser={currentUser}
              canManage={canManageProject}
              onInterviewSchedule={() => setShowInterviewModal(true)}
            />
          )}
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

// Overview Component
const ProjectOverview = ({ project, stats }) => (
  <div className="space-y-6">
    {/* Project Header */}
    <div className="flex items-start justify-between mb-6">
      <div className="flex-1">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">{project.title}</h1>
        <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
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
          {project.category && (
            <span className="flex items-center gap-1">
              <FiTag size={14} />
              {project.category.name}
            </span>
          )}
        </div>
        <p className="text-slate-600 leading-relaxed">{project.description}</p>
      </div>
      
      <div className="flex items-center gap-2">
        <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
          project.visibility === 'public' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-700'
        }`}>
          {project.visibility}
        </div>
      </div>
    </div>

    {/* Project Links */}
    {project.github_url && (
      <div className="flex gap-3 mb-6">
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
      </div>
    )}

    {/* Tags */}
    {project.tags && project.tags.length > 0 && (
      <div className="flex flex-wrap gap-2 mb-6">
        {project.tags.map((tag, index) => (
          <span key={index} className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium">
            <FiTag size={12} />
            {tag}
          </span>
        ))}
      </div>
    )}

    {/* Stats Grid */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-slate-50 p-4 rounded-xl">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <FiCalendar size={16} />
          Created
        </div>
        <div className="font-semibold text-slate-900">
          {format(new Date(project.created_at), 'MMM dd, yyyy')}
        </div>
      </div>
      
      {project.deadline && (
        <div className="bg-slate-50 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <FiClock size={16} />
            Deadline
          </div>
          <div className="font-semibold text-slate-900">
            {format(new Date(project.deadline), 'MMM dd, yyyy')}
          </div>
        </div>
      )}
      
      {project.location && (
        <div className="bg-slate-50 p-4 rounded-xl">
          <div className="flex items-center gap-2 text-slate-500 mb-1">
            <FiMapPin size={16} />
            Location
          </div>
          <div className="font-semibold text-slate-900">
            {project.location}
          </div>
        </div>
      )}
      
      <div className="bg-slate-50 p-4 rounded-xl">
        <div className="flex items-center gap-2 text-slate-500 mb-1">
          <FiDollarSign size={16} />
          Budget
        </div>
        <div className="font-semibold text-slate-900">
          ${stats.totalBudget.toLocaleString()}
        </div>
      </div>
    </div>

    {/* Team Members */}
    <div className="bg-white rounded-2xl p-6 border border-slate-200">
      <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
        <FiUsers className="text-blue-500" />
        Team Members
      </h3>
      <div className="space-y-3">
        {project.members && project.members.length > 0 ? (
          project.members.map((member, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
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
                <p className="text-sm text-slate-500">
                  {member.project_roles?.title || member.permission_level}
                  {member.performance_score && ` • Score: ${member.performance_score}`}
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-slate-400 text-center py-8">No team members yet</p>
        )}
      </div>
    </div>
  </div>
);

// Tasks Section Component
const TasksSection = ({ project, currentUser, canManage, onTaskCreate }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-bold text-slate-900">Project Tasks</h3>
      {canManage && (
        <button
          onClick={onTaskCreate}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          <FiPlus size={16} />
          Add Task
        </button>
      )}
    </div>
    
    <div className="space-y-3">
      {project.tasks && project.tasks.length > 0 ? (
        project.tasks.map((task, index) => (
          <div key={index} className="border border-slate-200 rounded-lg p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-3 h-3 rounded-full ${
                    task.status === 'completed' ? 'bg-emerald-500' :
                    task.status === 'in_progress' ? 'bg-blue-500' :
                    'bg-slate-300'
                  }`}></div>
                  <h4 className="font-semibold text-slate-900">{task.title}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    task.priority >= 4 ? 'bg-red-100 text-red-700' :
                    task.priority >= 3 ? 'bg-orange-100 text-orange-700' :
                    task.priority >= 2 ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    Priority: {task.priority}
                  </span>
                </div>
                {task.assigned_to_user && (
                  <div className="text-sm text-slate-500">
                    Assigned to: {task.assigned_to_user.profiles?.first_name} {task.assigned_to_user.profiles?.last_name}
                  </div>
                )}
                {task.due_date && (
                  <div className="text-sm text-slate-500">
                    Due: {format(new Date(task.due_date), 'MMM dd, yyyy')}
                  </div>
                )}
              </div>
            </div>
            {task.description && (
              <p className="text-slate-600 text-sm mt-2">{task.description}</p>
            )}
            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {task.tags.map((tag, tagIndex) => (
                  <span key={tagIndex} className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))
      ) : (
        <p className="text-slate-400 text-center py-8">No tasks created yet</p>
      )}
    </div>
  </div>
);

// Placeholder components for other sections
const DiscussionsSection = ({ project, onDiscussionCreate }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-bold text-slate-900">Project Discussions</h3>
      <button
        onClick={onDiscussionCreate}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
      >
        <FiPlus size={16} />
        Start Discussion
      </button>
    </div>
    <p className="text-slate-400 text-center py-8">Discussions feature coming soon...</p>
  </div>
);

const FilesSection = ({ project, onFileUpload }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-bold text-slate-900">Project Files</h3>
      <button
        onClick={onFileUpload}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
      >
        <FiUpload size={16} />
        Upload File
      </button>
    </div>
    <p className="text-slate-400 text-center py-8">File management feature coming soon...</p>
  </div>
);

const BudgetSection = ({ project, canManage }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-bold text-slate-900">Project Budget</h3>
      {canManage && (
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
          <FiPlus size={16} />
          Add Budget Category
        </button>
      )}
    </div>
    <p className="text-slate-400 text-center py-8">Budget tracking feature coming soon...</p>
  </div>
);

const InterviewsSection = ({ project, canManage, onInterviewSchedule }) => (
  <div className="space-y-4">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-bold text-slate-900">Project Interviews</h3>
      {canManage && (
        <button
          onClick={onInterviewSchedule}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
        >
          <FiPlus size={16} />
          Schedule Interview
        </button>
      )}
    </div>
    <p className="text-slate-400 text-center py-8">Interview scheduling feature coming soon...</p>
  </div>
);

export default EnhancedProjectDetailPage;
