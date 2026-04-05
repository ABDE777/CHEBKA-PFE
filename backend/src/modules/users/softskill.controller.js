import * as softSkillService from './softskill.service.js';

export const getSoftSkills = async (req, res, next) => {
  try {
    const softSkills = await softSkillService.getUserSoftSkills(req.user.id);
    res.json(softSkills);
  } catch (error) {
    next(error);
  }
};

export const addSoftSkill = async (req, res, next) => {
  try {
    const softSkill = await softSkillService.addSoftSkill(req.user.id, req.body);
    res.status(201).json(softSkill);
  } catch (error) {
    next(error);
  }
};

export const removeSoftSkill = async (req, res, next) => {
  try {
    const { id } = req.params;
    await softSkillService.removeSoftSkill(req.user.id, id);
    res.json({ message: 'Soft skill removed successfully' });
  } catch (error) {
    next(error);
  }
};
