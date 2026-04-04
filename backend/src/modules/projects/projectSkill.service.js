import prisma from '../../database/prisma.js';

/**
 * Associates required skills with a project
 */
export const addProjectSkill = async (projectId, skillId, isRequired = true, priority = 1) => {
  return await prisma.project_required_skills.create({
    data: {
      project_id: projectId,
      skill_id: skillId,
      is_required: isRequired,
      priority
    }
  });
};

export const getProjectSkills = async (projectId) => {
  return await prisma.project_required_skills.findMany({
    where: { project_id: projectId },
    include: { skills: true }
  });
};

export const removeProjectSkill = async (projectId, skillId) => {
  return await prisma.project_required_skills.delete({
    where: {
      project_id_skill_id: {
        project_id: projectId,
        skill_id: skillId
      }
    }
  });
};
