import prisma from '../../database/prisma.js';

export const findByUserAndCompanyId = async (userId, companyId) => {
  return await prisma.company_members.findUnique({
    where: {
      company_id_user_id: {
        company_id: companyId,
        user_id: userId,
      },
    },
    include: { companies: true },
  });
};

export const findByCompanyAndUser = async (companyId, userId) => {
  return await prisma.company_members.findFirst({
    where: {
      company_id: companyId,
      user_id: userId
    }
  });
};

export const findByUserId = async (userId) => {
  return await prisma.company_members.findMany({
    where: { user_id: userId },
    include: {
      companies: true
    }
  });
};

export const create = async (data) => {
  return await prisma.company_members.create({
    data: {
      company_id: data.company_id,
      user_id: data.user_id,
      role: data.role || 'member'
    }
  });
};
