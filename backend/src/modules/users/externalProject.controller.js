import * as externalProjectService from './externalProject.service.js';

export const getExternalProjects = async (req, res, next) => {
  try {
    const projects = await externalProjectService.getUserExternalProjects(req.user.id);
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

export const addExternalProject = async (req, res, next) => {
  try {
    const project = await externalProjectService.addExternalProject(req.user.id, req.body);
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
};

export const updateExternalProject = async (req, res, next) => {
  try {
    const project = await externalProjectService.updateExternalProject(req.params.id, req.user.id, req.body);
    res.json(project);
  } catch (error) {
    next(error);
  }
};

export const deleteExternalProject = async (req, res, next) => {
  try {
    await externalProjectService.deleteExternalProject(req.params.id, req.user.id);
    res.json({ message: 'Portfolio project deleted successfully' });
  } catch (error) {
    next(error);
  }
};
