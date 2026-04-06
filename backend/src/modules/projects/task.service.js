import prisma from '../../database/prisma.js';

const taskInclude = {
  assigned_to_user: {
    select: {
      id: true,
      username: true,
      profiles: true,
    },
  },
  created_by_user: {
    select: {
      id: true,
      username: true,
      profiles: true,
    },
  },
  task_comments: {
    include: {
      users: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
    },
    orderBy: {
      created_at: 'asc',
    },
  },
  task_attachments: true,
  task_dependencies_as_task: {
    include: {
      depends_on_tasks: {
        select: {
          id: true,
          title: true,
          status: true,
        },
      },
    },
  },
  parent_task: {
    select: {
      id: true,
      title: true,
      status: true,
    },
  },
  subtasks: {
    select: {
      id: true,
      title: true,
      status: true,
      priority: true,
      due_date: true,
      assigned_to: true,
    },
  },
};

const getDisplayName = (user) => {
  const profile = user?.profiles;
  if (!profile) {
    return user?.username || 'Unknown';
  }

  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();
  return fullName || user?.username || 'Unknown';
};

const mapTask = (task) => ({
  id: task.id,
  project_id: task.project_id,
  parent_task_id: task.parent_task_id,
  title: task.title,
  description: task.description,
  status: task.status,
  priority: task.priority,
  assigned_to: task.assigned_to,
  assigned_to_user: task.assigned_to_user,
  created_by: task.created_by,
  created_by_user: task.created_by_user,
  due_date: task.due_date,
  estimated_hours: task.estimated_hours,
  actual_hours: task.actual_hours,
  progress_pct: task.progress_pct,
  order_index: task.order_index,
  tags: task.tags,
  dependencies: task.task_dependencies_as_task?.map(dep => ({
    task_id: dep.task_id,
    depends_on_task_id: dep.depends_on_task_id,
    depends_on_task: dep.depends_on_tasks,
    dependency_type: dep.dependency_type,
  })) || [],
  comments: task.task_comments?.map(comment => ({
    id: comment.id,
    task_id: comment.task_id,
    user_id: comment.user_id,
    content: comment.content,
    parent_comment_id: comment.parent_comment_id,
    created_at: comment.created_at,
    updated_at: comment.updated_at,
    users: comment.users,
  })) || [],
  attachments: task.task_attachments || [],
  parent_task: task.parent_task,
  subtasks: task.subtasks || [],
  created_at: task.created_at,
  updated_at: task.updated_at,
});

export const createTask = async (userId, projectId, taskData) => {
  const {
    title,
    description,
    parent_task_id,
    assigned_to,
    priority = 1,
    due_date,
    estimated_hours,
    tags = [],
    order_index = 0,
  } = taskData;

  // Check user permissions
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
    throw new Error('You are not a member of this project');
  }

  const canCreateTask = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!canCreateTask) {
    throw new Error('You do not have permission to create tasks in this project');
  }

  // If assigned_to is provided, check if the user is a project member
  if (assigned_to) {
    const assignee = await prisma.project_members.findUnique({
      where: {
        project_id_user_id: {
          project_id: projectId,
          user_id: assigned_to,
        },
      },
    });

    if (!assignee) {
      throw new Error('Assigned user is not a member of this project');
    }
  }

  // If parent_task_id is provided, check if it exists and belongs to the project
  if (parent_task_id) {
    const parentTask = await prisma.project_tasks.findUnique({
      where: { id: parent_task_id },
    });

    if (!parentTask || parentTask.project_id !== projectId) {
      throw new Error('Parent task not found in this project');
    }
  }

  const task = await prisma.project_tasks.create({
    data: {
      project_id: projectId,
      parent_task_id,
      title,
      description,
      priority,
      assigned_to,
      created_by: userId,
      due_date: due_date ? new Date(due_date) : undefined,
      estimated_hours,
      tags,
      order_index,
    },
    include: taskInclude,
  });

  // Update project progress
  await updateProjectProgress(projectId);

  return mapTask(task);
};

export const getProjectTasks = async (projectId, userId, filters = {}) => {
  const { status, assigned_to, priority, search } = filters;

  // Check user permissions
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
    throw new Error('You are not a member of this project');
  }

  const canViewTasks = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewTasks) {
    throw new Error('You do not have permission to view tasks in this project');
  }

  const where = {
    project_id: projectId,
    ...(status && { status }),
    ...(assigned_to && { assigned_to }),
    ...(priority && { priority }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    }),
  };

  const tasks = await prisma.project_tasks.findMany({
    where,
    include: taskInclude,
    orderBy: [
      { order_index: 'asc' },
      { created_at: 'asc' },
    ],
  });

  return tasks.map(mapTask);
};

export const updateTask = async (userId, taskId, updateData) => {
  const {
    title,
    description,
    status,
    priority,
    assigned_to,
    due_date,
    estimated_hours,
    actual_hours,
    progress_pct,
    tags,
  } = updateData;

  // Get the task first to check permissions
  const existingTask = await prisma.project_tasks.findUnique({
    where: { id: taskId },
    include: {
      projects: {
        select: { owner_user_id: true },
      },
    },
  });

  if (!existingTask) {
    throw new Error('Task not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingTask.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isOwner = existingTask.projects.owner_user_id === userId;
  const isAdmin = member.permission_level === 'admin';
  const isTaskCreator = existingTask.created_by === userId;
  const isTaskAssignee = existingTask.assigned_to === userId;

  const canEditTask = isOwner || isAdmin || isTaskCreator || isTaskAssignee;
  if (!canEditTask) {
    throw new Error('You do not have permission to edit this task');
  }

  // If changing assignment, check if new assignee is a project member
  if (assigned_to && assigned_to !== existingTask.assigned_to) {
    const assignee = await prisma.project_members.findUnique({
      where: {
        project_id_user_id: {
          project_id: existingTask.project_id,
          user_id: assigned_to,
        },
      },
    });

    if (!assignee) {
      throw new Error('Assigned user is not a member of this project');
    }
  }

  const updateFields = {};
  if (title !== undefined) updateFields.title = title;
  if (description !== undefined) updateFields.description = description;
  if (status !== undefined) updateFields.status = status;
  if (priority !== undefined) updateFields.priority = priority;
  if (assigned_to !== undefined) updateFields.assigned_to = assigned_to;
  if (due_date !== undefined) updateFields.due_date = due_date ? new Date(due_date) : null;
  if (estimated_hours !== undefined) updateFields.estimated_hours = estimated_hours;
  if (actual_hours !== undefined) updateFields.actual_hours = actual_hours;
  if (progress_pct !== undefined) updateFields.progress_pct = progress_pct;
  if (tags !== undefined) updateFields.tags = tags;

  const task = await prisma.project_tasks.update({
    where: { id: taskId },
    data: updateFields,
    include: taskInclude,
  });

  // Update project progress
  await updateProjectProgress(existingTask.project_id);

  return mapTask(task);
};

export const deleteTask = async (userId, taskId) => {
  // Get the task first to check permissions
  const existingTask = await prisma.project_tasks.findUnique({
    where: { id: taskId },
    include: {
      projects: {
        select: { owner_user_id: true },
      },
    },
  });

  if (!existingTask) {
    throw new Error('Task not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingTask.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isOwner = existingTask.projects.owner_user_id === userId;
  const isAdmin = member.permission_level === 'admin';
  const isTaskCreator = existingTask.created_by === userId;

  const canDeleteTask = isOwner || isAdmin || isTaskCreator;
  if (!canDeleteTask) {
    throw new Error('You do not have permission to delete this task');
  }

  // Check for dependencies
  const dependencies = await prisma.task_dependencies.findMany({
    where: { depends_on_task_id: taskId },
  });

  if (dependencies.length > 0) {
    throw new Error('Cannot delete task that other tasks depend on');
  }

  await prisma.project_tasks.delete({
    where: { id: taskId },
  });

  // Update project progress
  await updateProjectProgress(existingTask.project_id);

  return { success: true };
};

export const addTaskDependency = async (userId, taskId, dependsOnTaskId, dependencyType = 'finish_to_start') => {
  // Check permissions
  const task = await prisma.project_tasks.findUnique({
    where: { id: taskId },
    select: { project_id: true },
  });

  if (!task) {
    throw new Error('Task not found');
  }

  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: task.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canEditTask = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!canEditTask) {
    throw new Error('You do not have permission to edit task dependencies');
  }

  // Check for circular dependencies
  const hasCircularDependency = await checkCircularDependency(taskId, dependsOnTaskId);
  if (hasCircularDependency) {
    throw new Error('Circular dependency detected');
  }

  const dependency = await prisma.task_dependencies.create({
    data: {
      task_id: taskId,
      depends_on_task_id: dependsOnTaskId,
      dependency_type: dependencyType,
    },
  });

  return dependency;
};

export const addTaskComment = async (userId, taskId, content, parentCommentId = null) => {
  // Check permissions
  const task = await prisma.project_tasks.findUnique({
    where: { id: taskId },
    select: { project_id: true },
  });

  if (!task) {
    throw new Error('Task not found');
  }

  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: task.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canComment = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canComment) {
    throw new Error('You do not have permission to comment on tasks');
  }

  const comment = await prisma.task_comments.create({
    data: {
      task_id: taskId,
      user_id: userId,
      content,
      parent_comment_id: parentCommentId,
    },
    include: {
      users: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
    },
  });

  return {
    id: comment.id,
    task_id: comment.task_id,
    user_id: comment.user_id,
    content: comment.content,
    parent_comment_id: comment.parent_comment_id,
    created_at: comment.created_at,
    updated_at: comment.updated_at,
    users: comment.users,
  };
};

export const uploadTaskAttachment = async (userId, taskId, attachmentData) => {
  const { file_name, file_url, file_size, mime_type } = attachmentData;

  // Check permissions
  const task = await prisma.project_tasks.findUnique({
    where: { id: taskId },
    select: { project_id: true },
  });

  if (!task) {
    throw new Error('Task not found');
  }

  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: task.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canUpload = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!canUpload) {
    throw new Error('You do not have permission to upload files');
  }

  const attachment = await prisma.task_attachments.create({
    data: {
      task_id: taskId,
      uploaded_by: userId,
      file_name,
      file_url,
      file_size,
      mime_type,
    },
  });

  return attachment;
};

// Helper function to check for circular dependencies
const checkCircularDependency = async (taskId, dependsOnTaskId) => {
  const visited = new Set();
  
  const checkDependency = async (currentTaskId) => {
    if (visited.has(currentTaskId)) {
      return true; // Circular dependency found
    }
    
    visited.add(currentTaskId);
    
    const dependencies = await prisma.task_dependencies.findMany({
      where: { task_id: currentTaskId },
      select: { depends_on_task_id: true },
    });
    
    for (const dep of dependencies) {
      if (dep.depends_on_task_id === taskId || await checkDependency(dep.depends_on_task_id)) {
        return true;
      }
    }
    
    return false;
  };
  
  return await checkDependency(dependsOnTaskId);
};

// Helper function to update project progress
const updateProjectProgress = async (projectId) => {
  const tasks = await prisma.project_tasks.findMany({
    where: { project_id: projectId },
    select: { status: true },
  });

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  await prisma.projects.update({
    where: { id: projectId },
    data: { progress_pct: progressPercentage },
  });
};
