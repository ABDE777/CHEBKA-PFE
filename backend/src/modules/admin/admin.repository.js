import prisma from '../../database/prisma.js';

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
 * Log an administrative action
 */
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
