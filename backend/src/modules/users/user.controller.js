import * as userService from './user.service.js';

export const getMe = async (req, res) => {
  try {
    const user = await userService.syncUserWithDb(req.user);
    // Fetch full data with skills and profile
    const fullUser = await userService.getUserById(user.id);
    res.json(fullUser);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error while fetching user data' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await userService.syncUserWithDb(req.user);
    const updated = await userService.updateUserProfile(user.id, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile' });
  }
};

export const addSkill = async (req, res) => {
  const { skillId, proficiencyLevel, yearsOfExperience } = req.body;
  try {
    const user = await userService.syncUserWithDb(req.user);
    const result = await userService.addUserSkill(user.id, skillId, proficiencyLevel, yearsOfExperience);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Error adding skill' });
  }
};

export const removeSkill = async (req, res) => {
  const { skillId } = req.params;
  try {
    const user = await userService.syncUserWithDb(req.user);
    await userService.removeUserSkill(user.id, skillId);
    res.json({ message: 'Skill removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing skill' });
  }
};
