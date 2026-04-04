/**
 * Weighted values for recommendation engines
 * Total should logically align with 1.0 (100%)
 */
export const WEIGHTS = {
  // Candidate vs Job
  CANDIDATE_JOB: {
    SKILLS: 0.4,
    SEMANTIC: 0.6
  },
  
  // User vs Project
  USER_PROJECT: {
    SKILLS: 0.5,
    SEMANTIC: 0.5
  },
  
  // Recency Decay (How fast old items lose score)
  RECENCY: {
    DECAY: 0.05, // Daily decay rate
    BOOST: 0.2   // Maximum boost for current day
  }
};
