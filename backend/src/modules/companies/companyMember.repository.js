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
