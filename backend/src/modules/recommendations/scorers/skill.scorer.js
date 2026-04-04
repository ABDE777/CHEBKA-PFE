/**
 * Technical skill scoring logic
 * Higher weight for "expert" and "advanced" proficiency.
 */
export const calculateSkillScore = (userSkills, requiredSkills) => {
  if (!requiredSkills || requiredSkills.length === 0) return 1.0;
  
  const skillWeights = { 'beginner': 0.5, 'intermediate': 0.8, 'advanced': 1.0, 'expert': 1.2 };
  let matches = 0;
  let totalScore = 0;
  
  requiredSkills.forEach(req => {
    const userMatch = userSkills.find(us => us.skill_id === req.skill_id);
    if (userMatch) {
      matches++;
      totalScore += skillWeights[userMatch.proficiency_level] || 0.8;
    }
  });

  // Return a normalized score [0, 1]
  return Math.min(1.0, totalScore / requiredSkills.length);
};
