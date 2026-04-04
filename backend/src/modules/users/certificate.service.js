import prisma from '../../database/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import httpStatus from 'http-status';

/**
 * Adds a new certification to user profile
 */
export const addCertificate = async (userId, certData) => {
  return await prisma.certificates.create({
    data: {
      user_id: userId,
      title: certData.title,
      issuing_organization: certData.issuing_organization,
      issue_date: certData.issue_date,
      expiration_date: certData.expiration_date,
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
