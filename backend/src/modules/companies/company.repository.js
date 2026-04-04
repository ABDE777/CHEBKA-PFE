import prisma from '../../database/prisma.js';

export const findAll = async () => {
  return await prisma.companies.findMany({
    where: { deleted_at: null },
    orderBy: { created_at: 'desc' }
  });
};

export const findById = async (id) => {
  return await prisma.companies.findUnique({
    where: { id }
  });
};

export const create = async (data) => {
  return await prisma.companies.create({
    data: {
      name: data.name,
      description: data.description,
      website: data.website,
      contact_email: data.contact_email,
      phone: data.phone,
      address: data.address,
      city: data.city,
      country: data.country,
      is_verified: false
    }
  });
};

export const update = async (id, data) => {
  return await prisma.companies.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.website !== undefined && { website: data.website }),
      ...(data.contact_email !== undefined && { contact_email: data.contact_email }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.address !== undefined && { address: data.address }),
      ...(data.city !== undefined && { city: data.city }),
      ...(data.country !== undefined && { country: data.country }),
      updated_at: new Date()
    }
  });
};

export const remove = async (id) => {
  return await prisma.companies.update({
    where: { id },
    data: { deleted_at: new Date() }
  });
};