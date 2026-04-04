import * as userService from './user.service.js';
import * as skillService from './skill.service.js';

export const getMe = async (req, res) => {
  try {
    // req.user.id is now provided by our generic authenticate middleware
    const fullUser = await userService.getUserById(req.user.id);
    res.json(fullUser);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const getProfile = async (req, res) => {
  try {
    const profile = await userService.getUserProfile(req.user.id);
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const updated = await userService.updateUserProfile(req.user.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const getSkills = async (req, res) => {
  try {
    const { search } = req.query;
    const skills = await skillService.getAllSkills(search || '');
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const addSkill = async (req, res) => {
  const { skillId, skillName, proficiencyLevel, yearsOfExperience } = req.body;
  try {
    let finalSkillId = skillId;
    
    // If skillName is provided, find or create the skill
    if (skillName && !skillId) {
      const skill = await skillService.findOrCreateGlobalSkill(skillName);
      finalSkillId = skill.id;
    } else if (skillId) {
      // Validate that skillId is a valid UUID and exists
      const existingSkill = await skillService.getSkillById(skillId);
      if (!existingSkill) {
        return res.status(400).json({ message: 'Skill not found' });
      }
    } else {
      return res.status(400).json({ message: 'Either skillId or skillName is required' });
    }
    
    const result = await userService.addUserSkill(req.user.id, finalSkillId, proficiencyLevel, yearsOfExperience);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const removeSkill = async (req, res) => {
  const { skillId } = req.params;
  try {
    await userService.removeUserSkill(req.user.id, skillId);
    res.json({ message: 'Skill removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

