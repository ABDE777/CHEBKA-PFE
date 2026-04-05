import prisma from '../../database/prisma.js';

export const create = async (data) => {
  return await prisma.external_projects.create({ data });
};

export const findById = async (id) => {
  return await prisma.external_projects.findUnique({
    where: { id },
  });
};

export const findByUserId = async (userId) => {
  return await prisma.external_projects.findMany({
    where: { user_id: userId },
    orderBy: [{ started_at: 'desc' }, { created_at: 'desc' }],
  });
};

export const update = async (id, data) => {
  return await prisma.external_projects.update({
    where: { id },
    data,
  });
};

export const remove = async (id) => {
  return await prisma.external_projects.delete({
    where: { id },
  });
};
