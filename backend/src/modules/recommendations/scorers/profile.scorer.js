/**
 * Profile completeness and quality scoring logic
 * Evaluates how complete and professional a user profile is
 */

export const calculateProfileCompletenessScore = (user) => {
    if (!user) return 0;

    const scores = {
        profile: calculateBasicProfileScore(user.profiles),
        skills: calculateSkillsScore(user.user_skills, user.user_soft_skills),
        experience: calculateExperiencePresenceScore(user.experiences),
        education: calculateEducationPresenceScore(user.education),
        documents: calculateDocumentsScore(user.documents),
        social: calculateSocialLinksScore(user.profiles),
    };

    // Weighted overall score
    const overallScore = (
        scores.profile * 0.20 +
        scores.skills * 0.30 +
        scores.experience * 0.20 +
        scores.education * 0.10 +
        scores.documents * 0.15 +
        scores.social * 0.05
    );

    return {
        overall: Math.min(1, Math.max(0, overallScore)),
        breakdown: scores,
        missingFields: getMissingFields(user, scores),
    };
};

/**
 * Calculate basic profile information score
 */
const calculateBasicProfileScore = (profile) => {
    if (!profile) return 0;

    const fields = [
        { key: 'first_name', weight: 0.15 },
        { key: 'last_name', weight: 0.15 },
        { key: 'headline', weight: 0.20 },
        { key: 'bio', weight: 0.20 },
        { key: 'avatar_url', weight: 0.10 },
        { key: 'city', weight: 0.05 },
        { key: 'country', weight: 0.05 },
        { key: 'availability_status', weight: 0.10 },
    ];

    const score = fields.reduce((sum, field) => {
        const value = profile[field.key];
        const hasValue = value && value.toString().trim().length > 0;
        return sum + (hasValue ? field.weight : 0);
    }, 0);

    return Math.min(1, score);
};

/**
 * Calculate skills score based on quantity and diversity
 */
const calculateSkillsScore = (technicalSkills, softSkills) => {
    const techCount = technicalSkills?.length || 0;
    const softCount = softSkills?.length || 0;

    // Technical skills score (0-1): Optimal range is 5-15 skills
    const techScore = Math.min(1, techCount / 10);

    // Soft skills score (0-1): Optimal range is 3-8 skills
    const softScore = Math.min(1, softCount / 5);

    // Weighted combination (technical skills more important)
    return techScore * 0.7 + softScore * 0.3;
};

/**
 * Calculate experience presence score
 */
const calculateExperiencePresenceScore = (experiences) => {
    if (!experiences || experiences.length === 0) return 0;

    const count = experiences.length;
    const hasCurrent = experiences.some(exp => exp.is_current);
    const hasDescriptions = experiences.filter(exp =>
        exp.description && exp.description.length > 50
    ).length;

    // Base score on count
    const countScore = Math.min(1, count / 3); // 3+ experiences = full score

    // Bonus for having current experience
    const currentBonus = hasCurrent ? 0.2 : 0;

    // Bonus for detailed descriptions
    const descriptionScore = hasDescriptions / Math.max(1, count) * 0.3;

    return Math.min(1, countScore * 0.5 + currentBonus + descriptionScore);
};

/**
 * Calculate education presence score
 */
const calculateEducationPresenceScore = (education) => {
    if (!education || education.length === 0) return 0;

    const count = education.length;
    const hasDetails = education.filter(edu =>
        edu.degree && edu.field_of_study && edu.institution_name
    ).length;

    // Base score
    const countScore = Math.min(1, count / 2); // 2+ education entries = full score

    // Quality score based on completeness
    const qualityScore = hasDetails / Math.max(1, count);

    return countScore * 0.4 + qualityScore * 0.6;
};

/**
 * Calculate documents score (resumes, certificates, etc.)
 */
const calculateDocumentsScore = (documents) => {
    if (!documents || documents.length === 0) return 0;

    const processedDocs = documents.filter(doc =>
        doc.parse_status === 'completed'
    ).length;

    // Having at least one processed document is good
    const presenceScore = processedDocs > 0 ? 1 : 0;

    // Bonus for multiple documents
    const varietyScore = Math.min(1, documents.length / 3);

    return presenceScore * 0.7 + varietyScore * 0.3;
};

/**
 * Calculate social links presence score
 */
const calculateSocialLinksScore = (profile) => {
    if (!profile) return 0;

    const links = [
        profile.github_url,
        profile.linkedin_url,
        profile.portfolio_url,
    ].filter(link => link && link.trim().length > 0);

    return Math.min(1, links.length / 2); // 2+ links = full score
};

/**
 * Identify missing profile fields for user guidance
 */
const getMissingFields = (user, scores) => {
    const missing = [];

    if (scores.profile < 0.5) {
        if (!user.profiles?.headline) missing.push('professional headline');
        if (!user.profiles?.bio) missing.push('bio/summary');
        if (!user.profiles?.avatar_url) missing.push('profile photo');
    }

    if (scores.skills < 0.5) {
        if (!user.user_skills?.length) missing.push('technical skills');
        if (!user.user_soft_skills?.length) missing.push('soft skills');
    }

    if (scores.experience < 0.5) {
        if (!user.experiences?.length) missing.push('work experience');
    }

    if (scores.education < 0.5) {
        if (!user.education?.length) missing.push('education background');
    }

    if (scores.documents < 0.5) {
        if (!user.documents?.length) missing.push('resume/CV document');
    }

    return missing;
};

/**
 * Calculate profile quality score (beyond completeness)
 * Considers professionalism, keyword optimization, etc.
 */
export const calculateProfileQualityScore = (user) => {
    if (!user || !user.profiles) return 0;

    let qualityScore = 0;

    // Headline quality (keywords, length)
    const headline = user.profiles.headline || '';
    if (headline.length > 20 && headline.length < 100) {
        qualityScore += 0.2;
    }

    // Bio quality (length, professionalism)
    const bio = user.profiles.bio || '';
    if (bio.length > 100 && bio.length < 500) {
        qualityScore += 0.2;
    }

    // Has professional links
    if (user.profiles.linkedin_url || user.profiles.portfolio_url) {
        qualityScore += 0.15;
    }

    // Has technical skills with proficiency levels
    const skilledWithLevel = user.user_skills?.filter(s => s.proficiency_level).length || 0;
    if (skilledWithLevel > 3) {
        qualityScore += 0.15;
    }

    // Has experience with descriptions
    const detailedExperience = user.experiences?.filter(exp =>
        exp.description && exp.description.length > 100
    ).length || 0;
    if (detailedExperience > 0) {
        qualityScore += 0.15;
    }

    // Has processed resume
    const hasResume = user.documents?.some(doc =>
        doc.parse_status === 'completed'
    );
    if (hasResume) {
        qualityScore += 0.15;
    }

    return Math.min(1, qualityScore);
};
