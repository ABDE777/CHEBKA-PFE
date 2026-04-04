/**
 * Recency scoring logic (Bumping new projects/jobs)
 * Exponential decay function: score = exp(-decay * days)
 */
export const calculateRecencyScore = (createdAt, decay = 0.05) => {
  const diffInTime = new Date().getTime() - new Date(createdAt).getTime();
  const diffInDays = diffInTime / (1000 * 3600 * 24);
  
  // Decays from 1.0 (today) to near 0 over 60-90 days
  return Math.exp(-decay * diffInDays);
};

export const applyRecencyBoost = (baseScore, recencyWeight = 0.2) => {
  return baseScore * (1 + (calculateRecencyScore(new Date()) * recencyWeight));
};
