import prisma from '../../database/prisma.js';

export const create = async (data) => {
  return await prisma.documents.create({ data });
};

export const findById = async (id) => {
  return await prisma.documents.findUnique({
    where: { id }
  });
};

export const findByUserId = async (userId) => {
  return await prisma.documents.findMany({
    where: { owner_user_id: userId },
    orderBy: { uploaded_at: 'desc' }
  });
};

export const remove = async (id) => {
  return await prisma.documents.delete({
    where: { id }
  });
};
