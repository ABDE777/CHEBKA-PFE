import prisma from '../../database/prisma.js';

export const create = async (data) => {
  return await prisma.events.create({
    data,
    include: { companies: true, users: { select: { id: true, profiles: true } } }
  });
};

export const findById = async (id) => {
  return await prisma.events.findUnique({
    where: { id },
    include: {
      companies: true,
      users: { select: { id: true, profiles: true } },
      event_images: true,
      _count: { select: { event_registrations: true } }
    }
  });
};

export const findAll = async ({ skip = 0, take = 10, status }) => {
  const where = {
    ...(status && { status })
  };

  const [items, total] = await Promise.all([
    prisma.events.findMany({
      where,
      skip,
      take,
      orderBy: { start_date: 'asc' },
      include: { companies: true, event_images: true }
    }),
    prisma.events.count({ where })
  ]);

  return { items, total, skip, take };
};
