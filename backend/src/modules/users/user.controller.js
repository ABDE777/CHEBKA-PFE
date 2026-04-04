import * as userService from './user.service.js';

export const getMe = async (req, res) => {
  try {
    // req.user.id is now provided by our generic authenticate middleware
    const fullUser = await userService.getUserById(req.user.id);
    res.json(fullUser);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error while fetching user data' });
  }
};

export const getProfile = async (req, res) => {
  try {
    const profile = await userService.getUserProfile(req.user.id);
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile metadata' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const updated = await userService.updateUserProfile(req.user.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile' });
  }
};

export const addSkill = async (req, res) => {
  const { skillId, proficiencyLevel, yearsOfExperience } = req.body;
  try {
    const result = await userService.addUserSkill(req.user.id, skillId, proficiencyLevel, yearsOfExperience);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error adding skill' });
  }
};

export const removeSkill = async (req, res) => {
  const { skillId } = req.params;
  try {
    await userService.removeUserSkill(req.user.id, skillId);
    res.json({ message: 'Skill removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing skill' });
  }
};

