import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Creates a NEW company verification request (Phase 6 MVP)
 */
export const createVerificationRequest = async (companyId, userId, documents) => {
  return await prisma.company_verification_requests.create({
    data: {
      company_id: companyId,
      requested_by: userId,
      status: 'pending',
      company_verification_documents: {
        create: documents?.map(d => ({
          file_url: d.url,
          file_name: d.name,
          mime_type: d.mime
        })) || []
      }
    },
    include: {
      company_verification_documents: true
    }
  });
};

/**
 * Updates a verification status (Admin only)
 */
export const updateVerificationStatus = async (requestId, adminId, status, notes) => {
  const result = await prisma.company_verification_requests.update({
    where: { id: requestId },
    data: {
      status,
      reviewed_by: adminId,
      reviewed_at: new Date(),
      review_notes: notes
    }
  });

  // If approved, update the company verified flag
  if (status === 'approved') {
    await prisma.companies.update({
      where: { id: result.company_id },
      data: { is_verified: true, verified_at: new Date() }
    });
  }

  return result;
};

/**
 * Lists all pending verification requests
 */
export const getPendingRequests = async () => {
  return await prisma.company_verification_requests.findMany({
    where: { status: 'pending' },
    include: { companies: true, users_company_verification_requests_requested_byTousers: true }
  });
};

/**
 * Creates a simple verification request without documents
 */
export const createRequest = async ({ company_id, requested_by }) => {
  return await prisma.company_verification_requests.create({
    data: {
      company_id,
      requested_by,
      status: 'pending'
    }
  });
};
