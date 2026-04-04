/**
 * Soft skill scoring logic
 * These are often more binary (has it or not) or based on intensity.
 */
export const calculateSoftSkillScore = (userSoftSkills, requiredSoftSkills) => {
  if (!requiredSoftSkills || requiredSoftSkills.length === 0) return 0.5; // Neutral
  
  const intensityMap = { 'low': 0.25, 'medium': 0.5, 'high': 0.75, 'excellent': 1.0 };
  let totalScore = 0;
  
  requiredSoftSkills.forEach(req => {
    const userMatch = userSoftSkills.find(uss => uss.soft_skill_id === req.soft_skill_id);
    if (userMatch) {
      totalScore += intensityMap[userMatch.level] || 0.5;
    }
  });

  return totalScore / requiredSoftSkills.length;
};
