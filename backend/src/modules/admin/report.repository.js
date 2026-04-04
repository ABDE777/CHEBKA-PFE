import prisma from '../../database/prisma.js';

export const create = async (data) => {
  return await prisma.reports.create({
    data
  });
};

export const findAll = async (status) => {
  return await prisma.reports.findMany({
    where: { ...(status && { status }) },
    include: {
      reporter: {
        select: { id: true, email: true, username: true }
      }
    },
    orderBy: { created_at: 'desc' }
  });
};

export const updateStatus = async (id, status) => {
  return await prisma.reports.update({
    where: { id },
    data: { status, updated_at: new Date() }
  });
};
