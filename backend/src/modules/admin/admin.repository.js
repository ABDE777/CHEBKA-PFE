import prisma from '../../database/prisma.js';

// Defensive check for Prisma client initialization
if (!prisma) {
  throw new Error('Prisma client failed to load from ../../database/prisma.js');
}

const ensurePrismaModel = (modelName) => {
  if (!prisma[modelName]) {
    throw new Error(`Prisma model '${modelName}' is undefined. Available models: ${Object.keys(prisma).filter(k => !k.startsWith('_') && typeof prisma[k] === 'object').join(', ')}`);
  }
  return prisma[modelName];
};

/**
 * Get global counts for the admin dashboard
 */
export const getGlobalStats = async () => {
  const [userCount, projectCount, jobCount, eventCount, companyCount] = await Promise.all([
    prisma.users.count(),
    prisma.projects.count(),
    prisma.job_offers.count(),
    prisma.events.count(),
    prisma.companies.count()
  ]);

  return {
    users: userCount,
    projects: projectCount,
    jobs: jobCount,
    events: eventCount,
    companies: companyCount
  };
};

/**
 * Get distribution of users by role
 */
export const getUserRoleDistribution = async () => {
  return await prisma.users.groupBy({
    by: ['global_role'],
    _count: { id: true }
  });
};

/**
 * Get detailed user stats for dashboard
 */
export const getUserStats = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [totalUsers, activeUsers, newUsers, studentCount] = await Promise.all([
    prisma.users.count(),
    prisma.users.count({ where: { is_active: true } }),
    prisma.users.count({ where: { created_at: { gte: thirtyDaysAgo } } }),
    prisma.users.count({ where: { global_role: 'student' } })
  ]);

  // Calculate retention rate (users who logged in within last 30 days)
  const retainedUsers = await prisma.users.count({
    where: {
      last_login_at: { gte: thirtyDaysAgo }
    }
  });
  const retentionRate = totalUsers > 0 ? Math.round((retainedUsers / totalUsers) * 100) : 0;

  return {
    totalUsers,
    activeUsers,
    newUsers,
    studentCount,
    retentionRate
  };
};
export const logActivity = async (data) => {
  return await prisma.activity_logs.create({
    data
  });
};

/**
 * Get current verification requests
 */
export const getPendingVerifications = async () => {
  return await prisma.company_verification_requests.findMany({
    where: { status: 'pending' },
    include: {
      companies: true,
      users_company_verification_requests_requested_byTousers: {
        select: { id: true, email: true, username: true }
      },
      company_verification_documents: true
    }
  });
};

export const updateVerificationStatus = async (id, data) => {
  return await prisma.company_verification_requests.update({
    where: { id },
    data
  });
};

export const getUsers = async ({ search, role, status, page, limit }) => {
  const skip = (page - 1) * limit;
  
  // Build where clause
  const where = {};
  
  if (search) {
    where.OR = [
      { username: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } }
    ];
  }
  
  if (role) {
    where.global_role = role;
  }
  
  if (status) {
    // Map status to is_active
    if (status === 'active') {
      where.is_active = true;
    } else if (status === 'inactive') {
      where.is_active = false;
    }
  }
  
  const [users, total] = await Promise.all([
    prisma.users.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        username: true,
        email: true,
        global_role: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    }),
    prisma.users.count({ where })
  ]);
  
  return {
    users,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
};

export const updateUser = async (id, data) => {
  const updateData = {};
  
  if (data.username !== undefined) updateData.username = data.username;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.role !== undefined) updateData.global_role = data.role;
  if (data.status !== undefined) {
    // Map status to is_active
    updateData.is_active = data.status === 'active';
  }
  
  const usersModel = ensurePrismaModel('users');
  return await usersModel.update({
    where: { id },
    data: updateData
  });
};

export const deleteUser = async (id) => {
  const usersModel = ensurePrismaModel('users');
  return await usersModel.delete({
    where: { id }
  });
};

export const createUser = async (data) => {
  const usersModel = ensurePrismaModel('users');
  return await usersModel.create({
    data: {
      keycloak_id: data.keycloak_id || `temp_${Date.now()}`,
      email: data.email,
      username: data.username,
      global_role: data.role || 'student',
      is_active: true,
      subscription_tier: 'free'
    }
  });
};

/**
 * Get user growth over time (last 12 months)
 */
export const getUserGrowthOverTime = async () => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
  
  const users = await prisma.users.findMany({
    where: { created_at: { gte: twelveMonthsAgo } },
    select: { created_at: true },
    orderBy: { created_at: 'asc' }
  });
  
  // Group by month
  const grouped = {};
  users.forEach(user => {
    const month = user.created_at.toISOString().slice(0, 7); // YYYY-MM
    grouped[month] = (grouped[month] || 0) + 1;
  });
  
  return Object.entries(grouped).map(([month, count]) => ({
    month,
    count,
    label: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }));
};

/**
 * Get project statistics
 */
export const getProjectStats = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const [total, active, completed, recent] = await Promise.all([
    prisma.projects.count(),
    prisma.projects.count({ where: { status: { not: 'completed' } } }),
    prisma.projects.count({ where: { status: 'completed' } }),
    prisma.projects.count({ where: { created_at: { gte: thirtyDaysAgo } } })
  ]);
  
  return { total, active, completed, recent };
};

/**
 * Get job statistics
 */
export const getJobStats = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const [total, active, filled, recent] = await Promise.all([
    prisma.job_offers.count(),
    prisma.job_offers.count({ where: { status: 'published' } }),
    prisma.job_offers.count({ where: { status: 'filled' } }),
    prisma.job_offers.count({ where: { created_at: { gte: thirtyDaysAgo } } })
  ]);
  
  return { total, active, filled, recent };
};

/**
 * Get company statistics
 */
export const getCompanyStats = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const [total, verified, pending, recent] = await Promise.all([
    prisma.companies.count(),
    prisma.companies.count({ where: { is_verified: true } }),
    prisma.company_verification_requests.count({ where: { status: 'pending' } }),
    prisma.companies.count({ where: { created_at: { gte: thirtyDaysAgo } } })
  ]);
  
  return { total, verified, pending, recent };
};

/**
 * Get event statistics
 */
export const getEventStats = async () => {
  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const [total, upcoming, past, recent] = await Promise.all([
    prisma.events.count(),
    prisma.events.count({ where: { start_date: { gt: now } } }),
    prisma.events.count({ where: { end_date: { lt: now } } }),
    prisma.events.count({ where: { created_at: { gte: thirtyDaysAgo } } })
  ]);
  
  return { total, upcoming, past, recent };
};

/**
 * Get user engagement metrics
 */
export const getEngagementStats = async () => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const [projectLikes, projectComments, jobApplications, eventRegistrations] = await Promise.all([
    prisma.project_likes.count({ where: { created_at: { gte: thirtyDaysAgo } } }),
    prisma.project_comments.count({ where: { created_at: { gte: thirtyDaysAgo } } }),
    prisma.job_applications.count({ where: { applied_at: { gte: thirtyDaysAgo } } }),
    prisma.event_registrations.count({ where: { registered_at: { gte: thirtyDaysAgo } } })
  ]);
  
  return {
    projectLikes,
    projectComments,
    jobApplications,
    eventRegistrations
  };
};

/**
 * Get top skills in demand
 */
export const getTopSkills = async (limit = 10) => {
  const skills = await prisma.user_skills.groupBy({
    by: ['skill_id'],
    _count: { user_id: true },
    orderBy: { _count: { user_id: 'desc' } },
    take: limit
  });
  
  // Get skill names
  const skillIds = skills.map(s => s.skill_id);
  const skillNames = await prisma.skills.findMany({
    where: { id: { in: skillIds } },
    select: { id: true, name: true }
  });
  
  const nameMap = {};
  skillNames.forEach(s => nameMap[s.id] = s.name);
  
  return skills.map(s => ({
    name: nameMap[s.skill_id] || 'Unknown',
    count: s._count.user_id
  }));
};

/**
 * Get platform activity summary
 */
export const getPlatformActivity = async () => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  const dailyStats = await Promise.all(
    Array.from({ length: 7 }, (_, i) => {
      const date = new Date(sevenDaysAgo);
      date.setDate(date.getDate() + i);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      return Promise.all([
        prisma.users.count({ where: { created_at: { gte: date, lt: nextDate } } }),
        prisma.projects.count({ where: { created_at: { gte: date, lt: nextDate } } }),
        prisma.job_offers.count({ where: { created_at: { gte: date, lt: nextDate } } }),
        prisma.job_applications.count({ where: { applied_at: { gte: date, lt: nextDate } } })
      ]).then(([users, projects, jobs, applications]) => ({
        date: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        users,
        projects,
        jobs,
        applications
      }));
    })
  );
  
  return dailyStats;
};
