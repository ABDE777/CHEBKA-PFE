import * as educationService from './education.service.js';

export const getEducation = async (req, res, next) => {
  try {
    const education = await educationService.getEducation(req.user.id);
    res.json(education);
  } catch (error) {
    next(error);
  }
};

export const addEducation = async (req, res, next) => {
  try {
    const education = await educationService.addEducation(req.user.id, req.body);
    res.status(201).json(education);
  } catch (error) {
    next(error);
  }
};

export const updateEducation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const education = await educationService.updateEducation(id, req.user.id, req.body);
    res.json(education);
  } catch (error) {
    next(error);
  }
};

export const deleteEducation = async (req, res, next) => {
  try {
    const { id } = req.params;
    await educationService.deleteEducation(id, req.user.id);
    res.json({ message: 'Education entry deleted successfully' });
  } catch (error) {
    next(error);
  }
};
