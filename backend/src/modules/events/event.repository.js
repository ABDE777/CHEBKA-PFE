import prisma from '../../database/prisma.js';

const organizerInclude = {
  select: {
    id: true,
    username: true,
    global_role: true,
    subscription_tier: true,
    profiles: true,
  },
};

const eventInclude = {
  companies: true,
  users: organizerInclude,
  event_images: true,
  _count: {
    select: {
      event_registrations: true,
    },
  },
};

export const create = async (data) => {
  return prisma.events.create({
    data,
    include: eventInclude,
  });
};

export const findById = async (id) => {
  return prisma.events.findUnique({
    where: { id },
    include: eventInclude,
  });
};

export const findAll = async ({ skip = 0, take = 10, status, search }) => {
  const where = {
    deleted_at: null,
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
            { city: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.events.findMany({
      where,
      skip,
      take,
      orderBy: { start_date: 'asc' },
      include: eventInclude,
    }),
    prisma.events.count({ where }),
  ]);

  return { items, total, skip, take };
};
