import prisma from '../../database/prisma.js';

/**
 * Basic exact match search for users by name or email
 */
export const searchUsersByNameOrEmail = async (query, limit = 10) => {
  return await prisma.users.findMany({
    where: {
      OR: [
        { username: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
        { 
          profiles: {
            OR: [
              { first_name: { contains: query, mode: 'insensitive' } },
              { last_name: { contains: query, mode: 'insensitive' } }
            ]
          }
        }
      ]
    },
    take: limit,
    include: { profiles: true }
  });
};

/**
 * Basic exact match search for job offers
 */
export const searchJobOffersByTitle = async (query, limit = 10) => {
  return await prisma.job_offers.findMany({
    where: {
      title: { contains: query, mode: 'insensitive' },
      status: 'published'
    },
    take: limit,
    include: { companies: true }
  });
};
