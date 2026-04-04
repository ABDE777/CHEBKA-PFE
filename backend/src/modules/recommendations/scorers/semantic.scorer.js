/**
 * Semantic similarity scoring logic
 * Higher weight for dense vector closeness.
 */
export const calculateSemanticScore = (cosineDistance) => {
  // cosineDistance 0 = identical, 2 = opposite
  // similarity = 1 - (cosineDistance)
  // We normalize to [0, 1]
  const similarity = 1 - Math.min(1.0, cosineDistance);
  return Math.max(0, similarity);
};

/**
 * Weighted combination of multiple scores
 */
export const weightedHybridScore = (skillScore, semanticScore, weights = { skill: 0.4, semantic: 0.6 }) => {
  return (skillScore * weights.skill) + (semanticScore * weights.semantic);
};
