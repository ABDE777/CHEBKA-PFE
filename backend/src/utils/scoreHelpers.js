/**
 * Utility to normalize a numeric score between a min and max range.
 * @param {number} value 
 * @param {number} min 
 * @param {number} max 
 * @returns {number} Normalized [0, 1]
 */
export const normalizeScore = (value, min, max) => {
  if (max === min) return 0;
  return (value - min) / (max - min);
};

/**
 * Weights aggregator for hybrid recommendation scoring
 */
export const aggregateWeights = (scores, weights) => {
  let finalScore = 0;
  let totalWeight = 0;

  for (const key in scores) {
    if (weights[key] !== undefined) {
      finalScore += scores[key] * weights[key];
      totalWeight += weights[key];
    }
  }

  return totalWeight === 0 ? 0 : finalScore / totalWeight;
};
