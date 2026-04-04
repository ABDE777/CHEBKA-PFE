import prisma from '../../database/prisma.js';

export const create = async (data) => {
  return await prisma.job_offers.create({
    data,
    include: {
      companies: true,
      job_offer_skills: { include: { skills: true } },
      job_offer_soft_skills: { include: { soft_skills: true } }
    }
  });
};

export const findById = async (id) => {
  return await prisma.job_offers.findUnique({
    where: { id },
    include: {
      companies: true,
      users: { include: { profiles: true } },
      job_offer_skills: { include: { skills: true } },
      job_offer_soft_skills: { include: { soft_skills: true } },
      _count: { select: { job_applications: true } }
    }
  });
};

export const findAll = async ({ skip = 0, take = 10, search, status, employment_type, experience_level, company_id }) => {
  const where = {
    deleted_at: null,
    ...(status && { status }),
    ...(employment_type && { employment_type }),
    ...(experience_level && { experience_level }),
    ...(company_id && { company_id }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } }
      ]
    })
  };

  const [items, total] = await Promise.all([
    prisma.job_offers.findMany({
      where,
      skip,
      take,
      orderBy: { created_at: 'desc' },
      include: {
        companies: true,
        job_offer_skills: { include: { skills: true } }
      }
    }),
    prisma.job_offers.count({ where })
  ]);

  return { items, total, skip, take };
};

export const update = async (id, data) => {
  return await prisma.job_offers.update({
    where: { id },
    data,
    include: { companies: true }
  });
};

export const remove = async (id) => {
  return await prisma.job_offers.update({
    where: { id },
    data: { deleted_at: new Date(), status: 'archived' }
  });
};
