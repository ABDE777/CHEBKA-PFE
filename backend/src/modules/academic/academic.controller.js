import * as academicService from './academic.service.js';

export const getUniversities = async (req, res) => {
  try {
    const universities = await academicService.getAllUniversities();
    res.json(universities);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching universities' });
  }
};

export const getFaculties = async (req, res) => {
  const { universityId } = req.params;
  try {
    const faculties = await academicService.getFacultiesByUniversityId(universityId);
    res.json(faculties);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching faculties' });
  }
};

export const getSpecialties = async (req, res) => {
  const { facultyId } = req.params;
  try {
    const specialties = await academicService.getSpecialtiesByFacultyId(facultyId);
    res.json(specialties);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching specialties' });
  }
};
