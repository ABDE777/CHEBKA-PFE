/**
 * User-User Recommendation Engine
 * Matches users for collaboration, mentorship, and networking
 */

import prisma from '../../../database/prisma.js';

/**
 * Get recommended users for collaboration
 */
export const getRecommendedUsersForCollaboration = async (userId, limit = 10) => {
    // Fetch target user with profile
    const user = await prisma.users.findUnique({
        where: { id: userId },
        include: {
            profiles: true,
            user_skills: { include: { skills: true } },
            user_soft_skills: { include: { soft_skills: true } },
            experiences: true,
            education: true,
            project_members: { include: { projects: true } },
        },
    });

    if (!user) {
        throw new Error('User not found');
    }

    // Fetch potential collaborators
    const candidates = await prisma.users.findMany({
        where: {
            id: { not: userId },
            is_active: true,
            deleted_at: null,
        },
        include: {
            profiles: true,
            user_skills: { include: { skills: true } },
            user_soft_skills: { include: { soft_skills: true } },
            experiences: true,
            project_members: { include: { projects: true } },
        },
        take: limit * 3,
        orderBy: { last_login_at: 'desc' },
    });

    // Score each candidate
    const userSkillIds = user.user_skills.map(s => s.skill_id);
    const userProjectIds = user.project_members.map(pm => pm.project_id);

    const recommendations = candidates
        .map(candidate => {
            const score = calculateCollaborationScore(user, candidate, userSkillIds, userProjectIds);
            return {
                user: candidate,
                score,
                explanation: generateCollaborationExplanation(user, candidate, score),
            };
        })
        .filter(r => r.score.overall > 0.3)
        .sort((a, b) => b.score.overall - a.score.overall)
        .slice(0, limit);

    return { recommendations };
};

/**
 * Calculate collaboration compatibility score
 */
const calculateCollaborationScore = (user, candidate, userSkillIds, userProjectIds) => {
    // 1. Complementary skills (35%)
    const complementarySkillScore = calculateComplementarySkills(
        user,
        candidate,
        userSkillIds
    );

    // 2. Shared interests/projects (25%)
    const sharedInterestScore = calculateSharedInterests(user, candidate, userProjectIds);

    // 3. Experience level compatibility (20%)
    const experienceCompatibilityScore = calculateExperienceCompatibility(
        user.experiences,
        candidate.experiences
    );

    // 4. Geographic proximity (10%)
    const locationScore = calculateLocationScore(user.profiles, candidate.profiles);

    // 5. Activity level (10%)
    const activityScore = calculateActivityScore(candidate);

    // Weighted final score
    const overall = (
        complementarySkillScore * 0.35 +
        sharedInterestScore * 0.25 +
        experienceCompatibilityScore * 0.20 +
        locationScore * 0.10 +
        activityScore * 0.10
    );

    return {
        overall: Math.min(1, Math.max(0, overall)),
        breakdown: {
            complementarySkills: complementarySkillScore,
            sharedInterests: sharedInterestScore,
            experienceCompatibility: experienceCompatibilityScore,
            location: locationScore,
            activity: activityScore,
        },
    };
};

/**
 * Calculate complementary skills score
 * Higher score when candidate has skills user doesn't have
 */
const calculateComplementarySkills = (user, candidate, userSkillIds) => {
    const candidateSkillIds = candidate.user_skills.map(s => s.skill_id);

    // Skills candidate has that user doesn't
    const complementarySkills = candidateSkillIds.filter(id => !userSkillIds.includes(id));

    // Skills they share (for collaboration compatibility)
    const sharedSkills = candidateSkillIds.filter(id => userSkillIds.includes(id));

    // Balance: some shared skills for communication, some complementary for value
    const sharedScore = Math.min(1, sharedSkills.length / 3); // At least 3 shared skills
    const complementaryScore = Math.min(1, complementarySkills.length / 5); // At least 5 unique skills

    return sharedScore * 0.4 + complementaryScore * 0.6;
};

/**
 * Calculate shared interests score
 */
const calculateSharedInterests = (user, candidate, userProjectIds) => {
    const candidateProjectIds = candidate.project_members.map(pm => pm.project_id);

    // Shared projects
    const sharedProjects = userProjectIds.filter(id => candidateProjectIds.includes(id));
    const projectScore = Math.min(1, sharedProjects.length / 2);

    // Similar fields based on skills
    const userSkillCategories = getUserSkillCategories(user.user_skills);
    const candidateSkillCategories = getUserSkillCategories(candidate.user_skills);

    const sharedCategories = userSkillCategories.filter(cat =>
        candidateSkillCategories.includes(cat)
    );
    const categoryScore = Math.min(1, sharedCategories.length / 2);

    return projectScore * 0.6 + categoryScore * 0.4;
};

/**
 * Get skill categories for a user
 */
const getUserSkillCategories = (userSkills) => {
    const categories = userSkills
        .map(s => s.skills?.category)
        .filter(Boolean);
    return [...new Set(categories)];
};

/**
 * Calculate experience level compatibility
 */
const calculateExperienceCompatibility = (userExperiences, candidateExperiences) => {
    const userYears = calculateTotalYears(userExperiences);
    const candidateYears = calculateTotalYears(candidateExperiences);

    // Calculate experience gap
    const gap = Math.abs(userYears - candidateYears);

    // Prefer moderate gaps (mentorship opportunities or peer collaboration)
    if (gap < 1) {
        return 0.8; // Peers - good for collaboration
    } else if (gap < 3) {
        return 1.0; // Moderate gap - excellent for mentorship
    } else if (gap < 5) {
        return 0.7; // Larger gap - still valuable
    } else {
        return 0.4; // Very large gap - may have communication challenges
    }
};

/**
 * Calculate total years of experience
 */
const calculateTotalYears = (experiences) => {
    if (!experiences || experiences.length === 0) return 0;

    return experiences.reduce((sum, exp) => {
        const start = new Date(exp.start_date);
        const end = exp.is_current ? new Date() : new Date(exp.end_date);
        const years = (end - start) / (1000 * 60 * 60 * 24 * 365);
        return sum + years;
    }, 0);
};

/**
 * Calculate geographic proximity score
 */
const calculateLocationScore = (userProfile, candidateProfile) => {
    if (!userProfile || !candidateProfile) return 0.5;

    // Same city
    if (userProfile.city && candidateProfile.city &&
        userProfile.city.toLowerCase() === candidateProfile.city.toLowerCase()) {
        return 1.0;
    }

    // Same country
    if (userProfile.country && candidateProfile.country &&
        userProfile.country.toLowerCase() === candidateProfile.country.toLowerCase()) {
        return 0.7;
    }

    return 0.3; // Different locations
};

/**
 * Calculate activity level score
 */
const calculateActivityScore = (candidate) => {
    const now = new Date();
    const lastLogin = candidate.last_login_at ? new Date(candidate.last_login_at) : new Date(0);
    const daysSinceLogin = (now - lastLogin) / (1000 * 60 * 60 * 24);

    if (daysSinceLogin < 1) return 1.0; // Active today
    if (daysSinceLogin < 7) return 0.8; // Active this week
    if (daysSinceLogin < 30) return 0.6; // Active this month
    if (daysSinceLogin < 90) return 0.4; // Active recently
    return 0.2; // Inactive
};

/**
 * Generate human-readable explanation for user recommendation
 */
const generateCollaborationExplanation = (user, candidate, score) => {
    const explanations = [];

    if (score.breakdown.complementarySkills > 0.7) {
        explanations.push('Has complementary skills that match your needs');
    }

    if (score.breakdown.sharedInterests > 0.6) {
        explanations.push('Shares similar interests and background');
    }

    if (score.breakdown.experienceCompatibility > 0.8) {
        const userYears = calculateTotalYears(user.experiences);
        const candidateYears = calculateTotalYears(candidate.experiences);
        if (candidateYears > userYears + 2) {
            explanations.push('Experienced professional who could mentor you');
        } else if (Math.abs(candidateYears - userYears) < 1) {
            explanations.push('Peer at similar career stage');
        }
    }

    if (score.breakdown.location > 0.7) {
        explanations.push('Located in your area');
    }

    return explanations.length > 0
        ? explanations.join('. ')
        : 'Potential collaboration match based on your profile';
};

/**
 * Get mentor recommendations (experienced users for junior users)
 */
export const getMentorRecommendations = async (userId, limit = 5) => {
    const user = await prisma.users.findUnique({
        where: { id: userId },
        include: {
            user_skills: true,
            experiences: true,
        },
    });

    if (!user) throw new Error('User not found');

    const userExperienceYears = calculateTotalYears(user.experiences);

    // Find experienced users in similar skill areas
    const mentors = await prisma.users.findMany({
        where: {
            id: { not: userId },
            is_active: true,
            deleted_at: null,
        },
        include: {
            profiles: true,
            user_skills: { include: { skills: true } },
            experiences: true,
        },
        take: limit * 2,
    });

    const recommendations = mentors
        .filter(mentor => {
            const mentorYears = calculateTotalYears(mentor.experiences);
            return mentorYears > userExperienceYears + 3; // At least 3 years more experienced
        })
        .map(mentor => ({
            user: mentor,
            experienceYears: calculateTotalYears(mentor.experiences),
            sharedSkills: mentor.user_skills.filter(ms =>
                user.user_skills.some(us => us.skill_id === ms.skill_id)
            ),
        }))
        .slice(0, limit);

    return { recommendations };
};
