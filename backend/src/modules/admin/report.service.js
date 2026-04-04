import * as reportRepo from './report.repository.js';
import * as adminService from './admin.service.js';

export const createReport = async (userId, reportData) => {
  return await reportRepo.create({
    ...reportData,
    reporter_id: userId
  });
};

export const listReports = async (status) => {
  return await reportRepo.findAll(status);
};

export const resolveReport = async (adminId, reportId, status) => {
  const result = await reportRepo.updateStatus(reportId, status);
  
  // Log moderation action
  await adminService.logAdminAction(
    adminId,
    `REPORT_${status.toUpperCase()}`,
    reportId,
    'report'
  );

  return result;
};
