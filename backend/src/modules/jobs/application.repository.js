import prisma from '../../database/prisma.js';

export const create = async (data) => {
  return await prisma.job_applications.create({
    data,
    include: {
      job_offers: { select: { title: true, created_by: true } }
    }
  });
};

export const findById = async (id) => {
  return await prisma.job_applications.findUnique({
    where: { id },
    include: {
      job_offers: true,
      users: { include: { profiles: true } }
    }
  });
};

export const findByUserAndJob = async (userId, jobId) => {
  return await prisma.job_applications.findUnique({
    where: { job_offer_id_user_id: { job_offer_id: jobId, user_id: userId } }
  });
};

export const findByUserId = async (userId) => {
  return await prisma.job_applications.findMany({
    where: { user_id: userId },
    include: { job_offers: { include: { companies: true } } },
    orderBy: { applied_at: 'desc' }
  });
};

export const findByJobId = async (jobId) => {
  return await prisma.job_applications.findMany({
    where: { job_offer_id: jobId },
    include: { users: { include: { profiles: true } } },
    orderBy: { applied_at: 'desc' }
  });
};

export const updateStatus = async (id, status) => {
  return await prisma.job_applications.update({
    where: { id },
    data: { status, updated_at: new Date() }
  });
};
