import prisma from '../../database/prisma.js';

const ownerInclude = {
  select: {
    id: true,
    username: true,
    global_role: true,
    subscription_tier: true,
    profiles: true,
  },
};

const projectInclude = {
  users: ownerInclude,
  project_categories: true,
  project_templates: true,
  project_images: true,
  project_members: {
    include: {
      users: ownerInclude,
      project_roles: true,
    },
  },
  project_required_skills: {
    include: {
      skills: true,
    },
  },
  project_tasks: {
    include: {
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
          users: ownerInclude,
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
    },
    orderBy: {
      order_index: 'asc',
      created_at: 'asc',
    },
  },
  project_discussions: {
    include: {
      users: ownerInclude,
      discussion_replies: {
        include: {
          users: ownerInclude,
        },
        orderBy: {
          created_at: 'asc',
        },
      },
    },
    orderBy: {
      is_pinned: 'desc',
      last_reply_at: 'desc',
      created_at: 'desc',
    },
  },
  project_files: {
    include: {
      uploaded_by_user: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
    },
    orderBy: {
      folder_path: 'asc',
      created_at: 'desc',
    },
  },
  project_budget: {
    include: {
      budget_transactions: {
        orderBy: {
          created_at: 'desc',
        },
      },
    },
  },
  project_interviews: {
    include: {
      applicant: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
      interviewer: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
    },
    orderBy: {
      scheduled_at: 'asc',
    },
  },
  progress_items: {
    orderBy: {
      display_order: 'asc',
      created_at: 'asc',
    },
  },
  _count: {
    select: {
      project_likes: true,
      project_comments: true,
      project_tasks: true,
      project_discussions: true,
      project_files: true,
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

const mapMember = (member) => ({
  id: member.id,
  user_id: member.user_id,
  role_id: member.role_id,
  permission_level: member.permission_level,
  performance_score: member.performance_score,
  availability_schedule: member.availability_schedule,
  joined_at: member.joined_at,
  project_roles: member.project_roles,
  users: member.users,
});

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
  created_at: task.created_at,
  updated_at: task.updated_at,
});

const mapDiscussion = (discussion) => ({
  id: discussion.id,
  project_id: discussion.project_id,
  user_id: discussion.user_id,
  title: discussion.title,
  content: discussion.content,
  category: discussion.category,
  is_pinned: discussion.is_pinned,
  is_locked: discussion.is_locked,
  reply_count: discussion.reply_count,
  last_reply_at: discussion.last_reply_at,
  created_at: discussion.created_at,
  updated_at: discussion.updated_at,
  users: discussion.users,
  replies: discussion.discussion_replies?.map(reply => ({
    id: reply.id,
    discussion_id: reply.discussion_id,
    user_id: reply.user_id,
    content: reply.content,
    parent_reply_id: reply.parent_reply_id,
    created_at: reply.created_at,
    updated_at: reply.updated_at,
    users: reply.users,
  })) || [],
});

const mapProjectFile = (file) => ({
  id: file.id,
  project_id: file.project_id,
  uploaded_by: file.uploaded_by,
  uploaded_by_user: file.uploaded_by_user,
  file_name: file.file_name,
  original_name: file.original_name,
  file_url: file.file_url,
  file_size: file.file_size,
  mime_type: file.mime_type,
  description: file.description,
  version: file.version,
  parent_file_id: file.parent_file_id,
  folder_path: file.folder_path,
  tags: file.tags,
  is_public: file.is_public,
  download_count: file.download_count,
  created_at: file.created_at,
  updated_at: file.updated_at,
});

const mapBudget = (budget) => ({
  id: budget.id,
  project_id: budget.project_id,
  category: budget.category,
  allocated_amount: budget.allocated_amount,
  spent_amount: budget.spent_amount,
  currency: budget.currency,
  description: budget.description,
  created_by: budget.created_by,
  created_at: budget.created_at,
  updated_at: budget.updated_at,
  transactions: budget.budget_transactions?.map(transaction => ({
    id: transaction.id,
    budget_id: transaction.budget_id,
    amount: transaction.amount,
    type: transaction.type,
    description: transaction.description,
    receipt_url: transaction.receipt_url,
    created_by: transaction.created_by,
    created_at: transaction.created_at,
  })) || [],
});

const mapInterview = (interview) => ({
  id: interview.id,
  project_id: interview.project_id,
  applicant_id: interview.applicant_id,
  applicant: interview.applicant,
  interviewer_id: interview.interviewer_id,
  interviewer: interview.interviewer,
  scheduled_at: interview.scheduled_at,
  duration_minutes: interview.duration_minutes,
  status: interview.status,
  interview_type: interview.interview_type,
  meeting_url: interview.meeting_url,
  notes: interview.notes,
  rating: interview.rating,
  decision: interview.decision,
  created_at: interview.created_at,
  updated_at: interview.updated_at,
});

const mapProjectDetail = (project) => ({
  ...project,
  created_by: project.owner_user_id,
  owner_user_id: project.owner_user_id,
  users: project.users,
  owner: {
    id: project.users?.id,
    username: project.users?.username,
    display_name: getDisplayName(project.users),
    profile: project.users?.profiles || null,
  },
  category: project.project_categories,
  template: project.project_templates,
  members: (project.project_members || []).map(mapMember),
  tasks: (project.project_tasks || []).map(mapTask),
  discussions: (project.project_discussions || []).map(mapDiscussion),
  files: (project.project_files || []).map(mapProjectFile),
  budget: (project.project_budget || []).map(mapBudget),
  interviews: (project.project_interviews || []).map(mapInterview),
  required_skills: (project.project_required_skills || []).map(skill => ({
    id: skill.skills?.id || skill.skill_id,
    skill_id: skill.skill_id,
    name: skill.skills?.name || 'Unknown skill',
    category: skill.skills?.category || null,
    description: skill.skills?.category ? `${skill.skills.category} skill` : null,
    is_required: skill.is_required,
    priority: skill.priority,
    level: skill.priority >= 4 ? 'expert' : skill.priority >= 3 ? 'advanced' : skill.priority >= 2 ? 'intermediate' : 'beginner',
  })),
  progress_items: project.progress_items || [],
  tags: project.tags || [],
  stats: project._count,
});

export const createProjectWithTemplate = async (userId, projectData) => {
  const {
    title,
    description,
    visibility = 'public',
    status = 'published',
    category_id,
    template_id,
    images = [],
    required_skills = [],
    start_date,
    end_date,
    deadline,
    location,
    github_url,
    interview_enabled = false,
    budget_total = 0,
    currency = 'USD',
    tags = [],
  } = projectData;

  // Check if user has permission (premium or company_rep)
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: { subscription_tier: true, global_role: true },
  });

  const isPremium = user?.subscription_tier === 'premium' || user?.global_role === 'company_rep' || user?.global_role === 'admin';
  if (!isPremium) {
    throw new Error('Premium subscription or company representative role required to create projects');
  }

  let templateTasks = [];
  let templateRoles = [];

  // If using a template, fetch template data
  if (template_id) {
    const template = await prisma.project_templates.findUnique({
      where: { id: template_id },
      include: {
        template_tasks: true,
        template_roles: true,
      },
    });

    if (!template) {
      throw new Error('Template not found');
    }

    templateTasks = template.template_tasks;
    templateRoles = template.template_roles;
  }

  const project = await prisma.projects.create({
    data: {
      owner_user_id: userId,
      title,
      description,
      visibility,
      status,
      category_id,
      template_id,
      start_date: start_date ? new Date(start_date) : undefined,
      end_date: end_date ? new Date(end_date) : undefined,
      deadline: deadline ? new Date(deadline) : undefined,
      location,
      github_url,
      interview_enabled,
      budget_total,
      currency,
      tags,
      project_images: images.length
        ? {
            create: images.map((url, index) => ({ url, display_order: index })),
          }
        : undefined,
      project_required_skills: required_skills.length
        ? {
            create: required_skills.map((skill) => ({
              skill_id: skill.id || skill.skill_id,
              is_required: skill.is_required ?? true,
              priority: skill.priority ?? 1,
            })),
          }
        : undefined,
      project_members: {
        create: {
          user_id: userId,
          permission_level: 'owner',
        },
      },
      project_tasks: templateTasks.length
        ? {
            create: templateTasks.map((task, index) => ({
              title: task.title,
              description: task.description,
              priority: task.priority,
              estimated_hours: task.estimated_hours,
              order_index: task.order_index || index,
            })),
          }
        : undefined,
    },
    include: projectInclude,
  });

  // Create roles from template
  if (templateRoles.length > 0) {
    await prisma.project_roles.createMany({
      data: templateRoles.map(role => ({
        project_id: project.id,
        title: role.title,
        description: role.description,
        required_skills: role.required_skills,
        is_required: role.is_required,
        max_members: role.max_members,
      })),
    });
  }

  return mapProjectDetail(project);
};

export const getProjectCategories = async () => {
  return await prisma.project_categories.findMany({
    orderBy: { name: 'asc' },
  });
};

export const getProjectTemplates = async (categoryId = null) => {
  const where = {
    is_public: true,
    ...(categoryId && { category_id: categoryId }),
  };

  return await prisma.project_templates.findMany({
    where,
    include: {
      project_categories: true,
      template_tasks: {
        orderBy: { order_index: 'asc' },
      },
      template_roles: true,
    },
    orderBy: { name: 'asc' },
  });
};

export const updateProjectProgress = async (projectId) => {
  const tasks = await prisma.project_tasks.findMany({
    where: { project_id: projectId },
    select: { status: true, estimated_hours: true, actual_hours: true },
  });

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const inProgressTasks = tasks.filter(task => task.status === 'in_progress').length;
  
  const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  // Update project progress
  await prisma.projects.update({
    where: { id: projectId },
    data: { progress_pct: progressPercentage },
  });

  return {
    total_tasks: totalTasks,
    completed_tasks: completedTasks,
    in_progress_tasks: inProgressTasks,
    progress_percentage: Math.round(progressPercentage * 100) / 100,
  };
};
