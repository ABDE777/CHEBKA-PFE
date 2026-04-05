import * as experienceService from './experience.service.js';

export const getExperience = async (req, res, next) => {
  try {
    const experience = await experienceService.getExperience(req.user.id);
    res.json(experience);
  } catch (error) {
    next(error);
  }
};

export const addExperience = async (req, res, next) => {
  try {
    const experience = await experienceService.addExperience(req.user.id, req.body);
    res.status(201).json(experience);
  } catch (error) {
    next(error);
  }
};

export const updateExperience = async (req, res, next) => {
  try {
    const { id } = req.params;
    const experience = await experienceService.updateExperience(id, req.user.id, req.body);
    res.json(experience);
  } catch (error) {
    next(error);
  }
};

export const deleteExperience = async (req, res, next) => {
  try {
    const { id } = req.params;
    await experienceService.deleteExperience(id, req.user.id);
    res.json({ message: 'Experience entry deleted successfully' });
  } catch (error) {
    next(error);
  }
};
