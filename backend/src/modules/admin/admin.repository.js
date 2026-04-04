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
