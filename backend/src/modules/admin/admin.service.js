import * as adminRepo from './admin.repository.js';

export const getDashboardStats = async () => {
  const [counts, roles, userStats] = await Promise.all([
    adminRepo.getGlobalStats(),
    adminRepo.getUserRoleDistribution(),
    adminRepo.getUserStats()
  ]);

  return {
    // Overview counts
    totalUsers: userStats.totalUsers,
    activeUsers: userStats.activeUsers,
    newUsers: userStats.newUsers,
    retentionRate: userStats.retentionRate,
    studentCount: userStats.studentCount,
    
    // Growth (placeholder calculations - compare with previous period)
    usersGrowth: 0,
    newUsersGrowth: 0,
    
    // Additional stats
    overview: counts,
    userDistribution: roles.map(r => ({ role: r.global_role, count: r._count.id }))
  };
};

export const listVerifications = async () => {
  return await adminRepo.getPendingVerifications();
};

export const processVerification = async (adminId, requestId, status, notes) => {
  const result = await adminRepo.updateVerificationStatus(requestId, {
    status,
    review_notes: notes,
    reviewed_by: adminId,
    reviewed_at: new Date()
  });

  // Log action
  await adminRepo.logActivity({
    user_id: adminId,
    action: `VERIFICATION_${status.toUpperCase()}`,
    entity_id: requestId,
    entity_type: 'company_verification_request',
    metadata: { notes }
  });

  return result;
};

export const logAdminAction = async (adminId, action, entityId, entityType, metadata = {}) => {
  return await adminRepo.logActivity({
    user_id: adminId,
    action,
    entity_id: entityId,
    entity_type: entityType,
    metadata
  });
};

export const listAllUsers = async ({ search, role, status, page, limit }) => {
  return await adminRepo.getUsers({ search, role, status, page, limit });
};

export const updateUserById = async (userId, data, adminId) => {
  const result = await adminRepo.updateUser(userId, data);
  
  // Log action (non-blocking)
  try {
    await adminRepo.logActivity({
      user_id: adminId,
      action: 'USER_UPDATED',
      entity_id: userId,
      entity_type: 'user',
      metadata: { updated_fields: Object.keys(data) }
    });
  } catch (logError) {
    console.warn('Failed to log admin activity:', logError.message);
  }
  
  return result;
};

export const deleteUserById = async (userId, adminId) => {
  await adminRepo.deleteUser(userId);
  
  // Log action (non-blocking)
  try {
    await adminRepo.logActivity({
      user_id: adminId,
      action: 'USER_DELETED',
      entity_id: userId,
      entity_type: 'user',
      metadata: {}
    });
  } catch (logError) {
    console.warn('Failed to log admin activity:', logError.message);
  }
};

export const createNewUser = async (data, adminId) => {
  const result = await adminRepo.createUser(data);
  
  // Log action (non-blocking)
  try {
    await adminRepo.logActivity({
      user_id: adminId,
      action: 'USER_CREATED',
      entity_id: result.id,
      entity_type: 'user',
      metadata: { role: data.role }
    });
  } catch (logError) {
    console.warn('Failed to log admin activity:', logError.message);
  }
  
  return result;
};

export const getAnalytics = async () => {
  const [
    userGrowth,
    projectStats,
    jobStats,
    companyStats,
    eventStats,
    engagementStats,
    topSkills,
    platformActivity
  ] = await Promise.all([
    adminRepo.getUserGrowthOverTime(),
    adminRepo.getProjectStats(),
    adminRepo.getJobStats(),
    adminRepo.getCompanyStats(),
    adminRepo.getEventStats(),
    adminRepo.getEngagementStats(),
    adminRepo.getTopSkills(10),
    adminRepo.getPlatformActivity()
  ]);

  return {
    userGrowth,
    projectStats,
    jobStats,
    companyStats,
    eventStats,
    engagementStats,
    topSkills,
    platformActivity
  };
};
