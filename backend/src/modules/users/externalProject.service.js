import httpStatus from 'http-status';
import { ApiError } from '../../utils/ApiError.js';
import * as externalProjectRepo from './externalProject.repository.js';

const mapProjectDates = (project) => ({
  ...project,
  started_at: project.started_at,
  ended_at: project.ended_at,
});

export const addExternalProject = async (userId, data) => {
  const project = await externalProjectRepo.create({
    user_id: userId,
    title: data.title,
    description: data.description,
    url: data.url,
    started_at: data.started_at ? new Date(data.started_at) : null,
    ended_at: data.ended_at ? new Date(data.ended_at) : null,
  });

  return mapProjectDates(project);
};

export const updateExternalProject = async (projectId, userId, data) => {
  const existingProject = await externalProjectRepo.findById(projectId);
  if (!existingProject || existingProject.user_id !== userId) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Not authorized to update this portfolio project');
  }

  const project = await externalProjectRepo.update(projectId, {
    title: data.title,
    description: data.description,
    url: data.url,
    started_at: data.started_at ? new Date(data.started_at) : null,
    ended_at: data.ended_at ? new Date(data.ended_at) : null,
  });

  return mapProjectDates(project);
};

export const deleteExternalProject = async (projectId, userId) => {
  const existingProject = await externalProjectRepo.findById(projectId);
  if (!existingProject || existingProject.user_id !== userId) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Not authorized to delete this portfolio project');
  }

  return await externalProjectRepo.remove(projectId);
};

export const getUserExternalProjects = async (userId) => {
  const projects = await externalProjectRepo.findByUserId(userId);
  return projects.map(mapProjectDates);
};
