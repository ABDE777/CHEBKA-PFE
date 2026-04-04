import prisma from '../../database/prisma.js';

export const getAllUniversities = async () => {
  return await prisma.universities.findMany({
    include: { faculties: true },
    orderBy: { name: 'asc' },
  });
};

export const getUniversityById = async (id) => {
  return await prisma.universities.findUnique({
    where: { id },
    include: { faculties: true },
  });
};

export const getFacultiesByUniversityId = async (universityId) => {
  return await prisma.faculties.findMany({
    where: { university_id: universityId },
    include: { specialties: true },
    orderBy: { name: 'asc' },
  });
};

export const getSpecialtiesByFacultyId = async (facultyId) => {
  return await prisma.specialties.findMany({
    where: { faculty_id: facultyId },
    orderBy: { name: 'asc' },
  });
};
