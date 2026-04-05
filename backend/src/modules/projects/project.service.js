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
  progress_items: {
    orderBy: {
      created_at: 'desc',
    },
  },
  _count: {
    select: {
      project_likes: true,
      project_comments: true,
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
  joined_at: member.joined_at,
  project_roles: member.project_roles,
  users: member.users,
});

const priorityToLevel = (priority = 1) => {
  if (priority >= 4) return 'expert';
  if (priority >= 3) return 'advanced';
  if (priority >= 2) return 'intermediate';
  return 'beginner';
};

const mapRequiredSkill = (record) => ({
  id: record.skills?.id || record.skill_id,
  skill_id: record.skill_id,
  name: record.skills?.name || 'Unknown skill',
  category: record.skills?.category || null,
  description: record.skills?.category ? `${record.skills.category} skill` : null,
  is_required: record.is_required,
  priority: record.priority,
  level: priorityToLevel(record.priority),
});

const mapProjectSummary = (project) => ({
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
  members_count: project.project_members?.length || 0,
});

const mapJoinRequest = (request) => ({
  id: request.id,
  user_id: request.user_id,
  project_id: request.entity_id,
  message: request.metadata?.message || '',
  status: request.metadata?.status || 'pending',
  created_at: request.created_at,
  users: request.users,
});

const mapProjectDetail = (project, joinRequests = []) => ({
  ...mapProjectSummary(project),
  members: (project.project_members || []).map(mapMember),
  required_skills: (project.project_required_skills || []).map(mapRequiredSkill),
  join_requests: joinRequests.map(mapJoinRequest),
  tags: (project.project_required_skills || [])
    .map((item) => item.skills?.name)
    .filter(Boolean)
    .slice(0, 6),
});

export const createProject = async (userId, projectData) => {
  const {
    title,
    description,
    visibility = 'public',
    status = 'published',
    images = [],
    required_skills = [],
    start_date,
    end_date,
  } = projectData;

  const project = await prisma.projects.create({
    data: {
      owner_user_id: userId,
      title,
      description,
      visibility,
      status,
      start_date: start_date ? new Date(start_date) : undefined,
      end_date: end_date ? new Date(end_date) : undefined,
      project_images: images.length
        ? {
            create: images.map((url) => ({ url })),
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
        },
      },
    },
    include: projectInclude,
  });

  return mapProjectSummary(project);
};

export const getAllProjects = async (filters = {}) => {
  const { limit = 10, skip = 0, search, status } = filters;

  const where = {
    deleted_at: null,
    visibility: 'public',
    ...(status ? { status } : { status: { not: 'archived' } }),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const projects = await prisma.projects.findMany({
    where,
    take: limit,
    skip,
    orderBy: { created_at: 'desc' },
    include: projectInclude,
  });

  return projects.map(mapProjectSummary);
};

export const getProjectById = async (id) => {
  const project = await prisma.projects.findFirst({
    where: { id, deleted_at: null },
    include: projectInclude,
  });

  return project ? mapProjectSummary(project) : null;
};

export const addMember = async (projectId, userId, roleId = null) => {
  const existing = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    include: {
      users: ownerInclude,
      project_roles: true,
    },
  });

  if (existing) {
    return mapMember(existing);
  }

  const member = await prisma.project_members.create({
    data: {
      project_id: projectId,
      user_id: userId,
      role_id: roleId,
    },
    include: {
      users: ownerInclude,
      project_roles: true,
    },
  });

  return mapMember(member);
};

export const getProjectDetail = async (id) => {
  const [project, joinRequests] = await Promise.all([
    prisma.projects.findFirst({
      where: { id, deleted_at: null },
      include: projectInclude,
    }),
    prisma.activity_logs.findMany({
      where: {
        entity_id: id,
        entity_type: 'project',
        action: 'project_join_request',
      },
      include: {
        users: ownerInclude,
      },
      orderBy: {
        created_at: 'desc',
      },
    }),
  ]);

  if (!project) {
    return null;
  }

  return mapProjectDetail(project, joinRequests);
};

export const joinProject = async (userId, projectId, message) => {
  const project = await prisma.projects.findFirst({
    where: { id: projectId, deleted_at: null },
    include: {
      users: ownerInclude,
      project_members: true,
    },
  });

  if (!project) {
    throw new Error('Project not found');
  }

  if (project.owner_user_id === userId) {
    throw new Error('You already own this project');
  }

  const isMember = project.project_members.some((member) => member.user_id === userId);
  if (isMember) {
    throw new Error('You are already a member of this project');
  }

  const existingRequests = await prisma.activity_logs.findMany({
    where: {
      user_id: userId,
      entity_id: projectId,
      entity_type: 'project',
      action: 'project_join_request',
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  const pendingRequest = existingRequests.find((request) => request.metadata?.status === 'pending');
  if (pendingRequest) {
    throw new Error('You already have a pending request for this project');
  }

  const request = await prisma.activity_logs.create({
    data: {
      user_id: userId,
      action: 'project_join_request',
      entity_id: projectId,
      entity_type: 'project',
      metadata: {
        status: 'pending',
        message: message || '',
        projectTitle: project.title,
        ownerName: getDisplayName(project.users),
      },
    },
    include: {
      users: ownerInclude,
    },
  });

  return mapJoinRequest(request);
};
