import * as adminRepo from './admin.repository.js';

export const getDashboardStats = async () => {
  const [counts, roles] = await Promise.all([
    adminRepo.getGlobalStats(),
    adminRepo.getUserRoleDistribution()
  ]);

  return {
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
