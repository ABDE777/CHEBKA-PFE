/**
 * Experience scoring logic
 * Calculates score based on years of experience, relevance, and recency
 */

export const calculateExperienceScore = (userExperience, jobRequirements = {}) => {
    if (!userExperience || userExperience.length === 0) {
        return 0;
    }

    const {
        requiredYears = 0,
        preferredLevel = null, // 'junior', 'mid', 'senior'
    } = jobRequirements;

    // Calculate total years of experience
    const totalYears = userExperience.reduce((sum, exp) => {
        const start = new Date(exp.start_date);
        const end = exp.is_current ? new Date() : new Date(exp.end_date);
        const years = (end - start) / (1000 * 60 * 60 * 24 * 365);
        return sum + years;
    }, 0);

    // Years score (0-1): How well does experience match requirements
    let yearsScore = 0;
    if (requiredYears > 0) {
        yearsScore = Math.min(1, totalYears / requiredYears);
    } else {
        // If no requirement, more experience is still better but with diminishing returns
        yearsScore = Math.min(1, totalYears / 10); // Cap at 10 years
    }

    // Recency score (0-1): More weight to recent experience
    const recencyScore = calculateRecencyScore(userExperience);

    // Seniority level match (0-1)
    const levelScore = calculateLevelMatch(userExperience, preferredLevel);

    // Weighted combination
    const experienceScore = (
        yearsScore * 0.4 +
        recencyScore * 0.35 +
        levelScore * 0.25
    );

    return Math.min(1, Math.max(0, experienceScore));
};

/**
 * Calculate recency score - more recent experience gets higher score
 */
const calculateRecencyScore = (experiences) => {
    if (!experiences || experiences.length === 0) return 0;

    const now = new Date();
    const weightedSum = experiences.reduce((sum, exp) => {
        const end = exp.is_current ? now : new Date(exp.end_date);
        const yearsAgo = (now - end) / (1000 * 60 * 60 * 24 * 365);

        // Exponential decay: recent experience worth more
        const weight = Math.exp(-0.3 * yearsAgo);
        return sum + weight;
    }, 0);

    // Normalize to 0-1 range
    return Math.min(1, weightedSum / experiences.length);
};

/**
 * Calculate level match score
 */
const calculateLevelMatch = (experiences, preferredLevel) => {
    if (!preferredLevel) return 0.5; // Neutral if no preference

    const jobTitles = experiences.map(exp =>
        (exp.job_title || '').toLowerCase()
    );

    const levelKeywords = {
        junior: ['junior', 'entry', 'associate', 'intern'],
        mid: ['mid', 'middle', 'regular'],
        senior: ['senior', 'lead', 'principal', 'staff', 'manager', 'director'],
    };

    const keywords = levelKeywords[preferredLevel] || [];
    const hasMatch = jobTitles.some(title =>
        keywords.some(keyword => title.includes(keyword))
    );

    return hasMatch ? 1 : 0.3; // Full match or partial credit
};

/**
 * Calculate experience relevance based on job description keywords
 */
export const calculateExperienceRelevance = (experiences, jobDescription) => {
    if (!experiences || !jobDescription || experiences.length === 0) {
        return 0;
    }

    // Extract keywords from job description
    const descriptionWords = jobDescription
        .toLowerCase()
        .split(/\s+/)
        .filter(word => word.length > 3);

    // Check how many experience descriptions contain these keywords
    const relevanceScores = experiences.map(exp => {
        const expText = `${exp.job_title} ${exp.description || ''}`.toLowerCase();
        const matches = descriptionWords.filter(word =>
            expText.includes(word)
        ).length;
        return Math.min(1, matches / 10); // Normalize
    });

    // Average relevance across all experiences
    return relevanceScores.reduce((sum, score) => sum + score, 0) / relevanceScores.length;
};
