import prisma from '../../database/prisma.js';

// Permission levels hierarchy
const PERMISSION_HIERARCHY = {
  owner: 4,
  admin: 3,
  member: 2,
  viewer: 1,
};

// Default permissions for each role
const DEFAULT_PERMISSIONS = {
  owner: [
    'project_full_control',
    'delete_project',
    'manage_members',
    'manage_budget',
    'create_tasks',
    'edit_all_tasks',
    'delete_all_tasks',
    'create_discussions',
    'edit_all_discussions',
    'delete_all_discussions',
    'upload_files',
    'manage_interviews',
    'view_project',
    'view_tasks',
    'view_files',
    'view_discussions',
    'view_budget',
  ],
  admin: [
    'manage_members',
    'manage_budget',
    'create_tasks',
    'edit_all_tasks',
    'delete_all_tasks',
    'create_discussions',
    'edit_all_discussions',
    'delete_all_discussions',
    'upload_files',
    'manage_interviews',
    'view_project',
    'view_tasks',
    'view_files',
    'view_discussions',
    'view_budget',
  ],
  member: [
    'create_tasks',
    'edit_own_tasks',
    'delete_own_tasks',
    'upload_files',
    'participate_discussions',
    'view_project',
    'view_tasks',
    'view_files',
    'view_discussions',
  ],
  viewer: [
    'view_project',
    'view_tasks',
    'view_files',
    'view_discussions',
    'view_budget',
  ],
};

/**
 * Check if a user has a specific permission for a project
 */
export const hasProjectPermission = async (userId, projectId, permission) => {
  // Get user's role in the project
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    return false;
  }

  // Check if user's role has the required permission
  const userPermissions = DEFAULT_PERMISSIONS[member.permission_level] || [];
  return userPermissions.includes(permission);
};

/**
 * Check if user has any of the specified permissions
 */
export const hasAnyProjectPermission = async (userId, projectId, permissions) => {
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    return false;
  }

  const userPermissions = DEFAULT_PERMISSIONS[member.permission_level] || [];
  return permissions.some(permission => userPermissions.includes(permission));
};

/**
 * Check if user has all specified permissions
 */
export const hasAllProjectPermissions = async (userId, projectId, permissions) => {
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    return false;
  }

  const userPermissions = DEFAULT_PERMISSIONS[member.permission_level] || [];
  return permissions.every(permission => userPermissions.includes(permission));
};

/**
 * Get user's permission level for a project
 */
export const getUserProjectPermissionLevel = async (userId, projectId) => {
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  return member ? member.permission_level : null;
};

/**
 * Check if user can perform action on a specific resource (task, file, etc.)
 */
export const canAccessResource = async (userId, projectId, resourceType, resourceId, action) => {
  // First check basic project permissions
  const hasPermission = await hasProjectPermission(userId, projectId, getRequiredPermission(resourceType, action));
  if (!hasPermission) {
    return { allowed: false, reason: 'Insufficient project permissions' };
  }

  // Additional resource-specific checks
  switch (resourceType) {
    case 'task':
      return await canAccessTask(userId, resourceId, action);
    case 'file':
      return await canAccessFile(userId, resourceId, action);
    case 'discussion':
      return await canAccessDiscussion(userId, resourceId, action);
    case 'budget':
      return await canAccessBudget(userId, resourceId, action);
    case 'interview':
      return await canAccessInterview(userId, resourceId, action);
    default:
      return { allowed: true };
  }
};

/**
 * Get the required permission for a specific action on a resource type
 */
const getRequiredPermission = (resourceType, action) => {
  const permissionMap = {
    task: {
      create: 'create_tasks',
      edit: 'edit_own_tasks',
      edit_all: 'edit_all_tasks',
      delete: 'delete_own_tasks',
      delete_all: 'delete_all_tasks',
      view: 'view_tasks',
    },
    file: {
      create: 'upload_files',
      edit: 'upload_files',
      delete: 'upload_files',
      view: 'view_files',
      download: 'view_files',
    },
    discussion: {
      create: 'create_discussions',
      edit: 'edit_own_discussions',
      edit_all: 'edit_all_discussions',
      delete: 'delete_own_discussions',
      delete_all: 'delete_all_discussions',
      view: 'view_discussions',
      reply: 'participate_discussions',
    },
    budget: {
      create: 'manage_budget',
      edit: 'manage_budget',
      delete: 'manage_budget',
      view: 'view_budget',
    },
    interview: {
      create: 'manage_interviews',
      edit: 'manage_interviews',
      delete: 'manage_interviews',
      view: 'view_interviews',
      complete: 'manage_interviews',
    },
  };

  return permissionMap[resourceType]?.[action] || null;
};

/**
 * Check if user can access a specific task
 */
const canAccessTask = async (userId, taskId, action) => {
  const task = await prisma.project_tasks.findUnique({
    where: { id: taskId },
    select: { 
      project_id: true, 
      created_by: true, 
      assigned_to: true,
      parent_task_id: true,
    },
  });

  if (!task) {
    return { allowed: false, reason: 'Task not found' };
  }

  // Get user's role in the project
  const userLevel = await getUserProjectPermissionLevel(userId, task.project_id);
  const isOwnerOrAdmin = ['owner', 'admin'].includes(userLevel);
  const isTaskCreator = task.created_by === userId;
  const isTaskAssignee = task.assigned_to === userId;

  switch (action) {
    case 'edit':
      if (isOwnerOrAdmin || isTaskCreator || isTaskAssignee) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot edit this task' };
    
    case 'delete':
      if (isOwnerOrAdmin || isTaskCreator) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot delete this task' };
    
    case 'view':
      return { allowed: true };
    
    default:
      return { allowed: false, reason: 'Unknown action' };
  }
};

/**
 * Check if user can access a specific file
 */
const canAccessFile = async (userId, fileId, action) => {
  const file = await prisma.project_files.findUnique({
    where: { id: fileId },
    select: { 
      project_id: true, 
      uploaded_by: true, 
      is_public: true,
    },
  });

  if (!file) {
    return { allowed: false, reason: 'File not found' };
  }

  const userLevel = await getUserProjectPermissionLevel(userId, file.project_id);
  const isOwnerOrAdmin = ['owner', 'admin'].includes(userLevel);
  const isFileUploader = file.uploaded_by === userId;

  switch (action) {
    case 'edit':
    case 'delete':
      if (isOwnerOrAdmin || isFileUploader) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot modify this file' };
    
    case 'view':
    case 'download':
      if (file.is_public || isOwnerOrAdmin || ['member'].includes(userLevel)) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot access this private file' };
    
    default:
      return { allowed: false, reason: 'Unknown action' };
  }
};

/**
 * Check if user can access a specific discussion
 */
const canAccessDiscussion = async (userId, discussionId, action) => {
  const discussion = await prisma.project_discussions.findUnique({
    where: { id: discussionId },
    select: { 
      project_id: true, 
      user_id: true, 
      is_locked: true,
    },
  });

  if (!discussion) {
    return { allowed: false, reason: 'Discussion not found' };
  }

  const userLevel = await getUserProjectPermissionLevel(userId, discussion.project_id);
  const isOwnerOrAdmin = ['owner', 'admin'].includes(userLevel);
  const isDiscussionCreator = discussion.user_id === userId;

  switch (action) {
    case 'edit':
    case 'delete':
    case 'lock':
    case 'pin':
      if (isOwnerOrAdmin || isDiscussionCreator) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot modify this discussion' };
    
    case 'reply':
      if (discussion.is_locked) {
        return { allowed: false, reason: 'Discussion is locked' };
      }
      return { allowed: true };
    
    case 'view':
      return { allowed: true };
    
    default:
      return { allowed: false, reason: 'Unknown action' };
  }
};

/**
 * Check if user can access budget operations
 */
const canAccessBudget = async (userId, budgetId, action) => {
  const budget = await prisma.project_budget.findUnique({
    where: { id: budgetId },
    select: { project_id: true },
  });

  if (!budget) {
    return { allowed: false, reason: 'Budget category not found' };
  }

  const userLevel = await getUserProjectPermissionLevel(userId, budget.project_id);
  const canManageBudget = ['owner', 'admin'].includes(userLevel);

  switch (action) {
    case 'create':
    case 'edit':
    case 'delete':
      if (canManageBudget) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot manage budget' };
    
    case 'view':
      return { allowed: true };
    
    default:
      return { allowed: false, reason: 'Unknown action' };
  }
};

/**
 * Check if user can access interview operations
 */
const canAccessInterview = async (userId, interviewId, action) => {
  const interview = await prisma.project_interviews.findUnique({
    where: { id: interviewId },
    select: { 
      project_id: true, 
      applicant_id: true, 
      interviewer_id: true,
      status: true,
    },
  });

  if (!interview) {
    return { allowed: false, reason: 'Interview not found' };
  }

  const userLevel = await getUserProjectPermissionLevel(userId, interview.project_id);
  const isOwnerOrAdmin = ['owner', 'admin'].includes(userLevel);
  const isApplicant = interview.applicant_id === userId;
  const isInterviewer = interview.interviewer_id === userId;

  switch (action) {
    case 'schedule':
    if (isOwnerOrAdmin) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot schedule interviews' };
    
    case 'edit':
    case 'cancel':
      if (isOwnerOrAdmin || isApplicant || isInterviewer) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot modify this interview' };
    
    case 'complete':
    case 'rate':
      if (isOwnerOrAdmin || isInterviewer) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot complete/rate this interview' };
    
    case 'view':
      if (isOwnerOrAdmin || isApplicant || isInterviewer) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Cannot view this interview' };
    
    default:
      return { allowed: false, reason: 'Unknown action' };
  }
};

/**
 * Middleware function to check project permissions
 */
export const checkProjectPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const { projectId } = req.params;
      const userId = req.user.id;

      const hasPermission = await hasProjectPermission(userId, projectId, requiredPermission);
      
      if (!hasPermission) {
        return res.status(403).json({ 
          message: 'Insufficient permissions',
          required: requiredPermission,
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({ message: 'Permission check failed' });
    }
  };
};

/**
 * Middleware function to check resource access
 */
export const checkResourceAccess = (resourceType, action) => {
  return async (req, res, next) => {
    try {
      const { projectId, resourceId } = req.params;
      const userId = req.user.id;

      const accessResult = await canAccessResource(userId, projectId, resourceType, resourceId, action);
      
      if (!accessResult.allowed) {
        return res.status(403).json({ 
          message: accessResult.reason || 'Access denied',
          resource: resourceType,
          action,
        });
      }

      next();
    } catch (error) {
      console.error('Resource access check error:', error);
      return res.status(500).json({ message: 'Access check failed' });
    }
  };
};
