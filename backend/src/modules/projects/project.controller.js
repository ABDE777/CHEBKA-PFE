import * as projectService from './project.service.js';

export const createProject = async (req, res) => {
  try {
    const project = await projectService.createProject(req.user.id, req.body);
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Error creating project' });
  }
};

export const getProjects = async (req, res) => {
  const { limit, skip, search } = req.query;
  try {
    const projects = await projectService.getAllProjects({
      limit: parseInt(limit, 10) || 10,
      skip: parseInt(skip, 10) || 0,
      search: search || ''
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching projects' });
  }
};

export const getProjectById = async (req, res) => {
  const { id } = req.params;
  try {
    const project = await projectService.getProjectById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project details' });
  }
};

export const addMember = async (req, res) => {
  const { projectId } = req.params;
  const { userId, roleId } = req.body;
  try {
    const result = await projectService.addMember(projectId, userId, roleId);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Error adding member to project' });
  }
};

export const getProjectDetail = async (req, res) => {
  const { id } = req.params;
  try {
    const project = await projectService.getProjectDetail(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching project details' });
  }
};

export const joinProject = async (req, res) => {
  const { id } = req.params;
  const { message } = req.body;
  try {
    const result = await projectService.joinProject(req.user.id, id, message);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Error joining project' });
  }
};
