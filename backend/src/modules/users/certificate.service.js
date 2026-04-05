import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Get all certificates for a user
 */
export const getCertificates = async (userId) => {
  return await prisma.certificates.findMany({
    where: { user_id: userId },
    orderBy: { issue_date: 'desc' }
  });
};

/**
 * Adds a new certification to user profile
 */
export const addCertificate = async (userId, certData) => {
  return await prisma.certificates.create({
    data: {
      user_id: userId,
      title: certData.title,
      issuing_organization: certData.issuing_organization,
      issue_date: certData.issue_date ? new Date(certData.issue_date) : null,
      expiration_date: certData.expiration_date ? new Date(certData.expiration_date) : null,
      credential_id: certData.credential_id,
      credential_url: certData.credential_url
    }
  });
};

/**
 * Removes a certificate
 */
export const deleteCertificate = async (certId, userId) => {
  const cert = await prisma.certificates.findUnique({ where: { id: certId } });
  if (!cert || cert.user_id !== userId) throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to delete this certificate");

  return await prisma.certificates.delete({ where: { id: certId } });
};

export const updateCertificate = async (certId, userId, data) => {
  const cert = await prisma.certificates.findUnique({ where: { id: certId } });
  if (!cert || cert.user_id !== userId) throw new ApiError(httpStatus.FORBIDDEN, "Not authorized to update this certificate");

  return await prisma.certificates.update({
    where: { id: certId },
    data: {
      title: data.title,
      issuing_organization: data.issuing_organization,
      issue_date: data.issue_date ? new Date(data.issue_date) : null,
      expiration_date: data.expiration_date ? new Date(data.expiration_date) : null,
      credential_id: data.credential_id,
      credential_url: data.credential_url
    }
  });
};
