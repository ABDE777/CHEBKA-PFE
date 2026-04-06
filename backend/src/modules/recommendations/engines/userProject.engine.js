/**
 * User-Project Recommendation Engine
 * Matches users to projects based on skills, interests, and collaboration patterns
 */

import prisma from '../../../database/prisma.js';
import { calculateSkillScore } from '../scorers/skill.scorer.js';
import { calculateSemanticScore } from '../scorers/semantic.scorer.js';
import { calculateExperienceScore } from '../scorers/experience.scorer.js';
import { calculateProfileCompletenessScore } from '../scorers/profile.scorer.js';

/**
 * Get personalized project recommendations for a user
 */
export const getRecommendedProjectsForUser = async (userId, limit = 10) => {
    // Fetch user with full profile
    const user = await prisma.users.findUnique({
        where: { id: userId },
        include: {
            profiles: true,
            user_skills: { include: { skills: true } },
            user_soft_skills: { include: { soft_skills: true } },
            experiences: true,
            education: true,
            project_members: true,
        },
    });

    if (!user) {
        throw new Error('User not found');
    }

    // Check profile completeness
    const profileScore = calculateProfileCompletenessScore(user);
    if (profileScore.overall < 0.3) {
        return {
            profileComplete: false,
            missingFields: profileScore.missingFields,
            recommendations: [],
            message: 'Complete your profile to get better project recommendations',
        };
    }

    // Fetch active projects
    const projects = await prisma.projects.findMany({
        where: {
            status: { in: ['active', 'recruiting'] },
            visibility: 'public',
            deleted_at: null,
        },
        include: {
            project_required_skills: { include: { skills: true } },
            project_required_soft_skills: { include: { soft_skills: true } },
            project_members: { include: { users: true } },
            companies: true,
        },
        take: limit * 3,
        orderBy: { created_at: 'desc' },
    });

    // Score each project
    const userSkillIds = user.user_skills.map(s => s.skill_id);
    const userSoftSkillIds = user.user_soft_skills.map(s => s.soft_skill_id);

    const recommendations = await Promise.all(
        projects
            .filter(project => !project.project_members.some(m => m.user_id === userId))
            .map(async (project) => {
                const score = await calculateProjectMatchScore(user, project, userSkillIds, userSoftSkillIds);
                return {
                    project,
                    score,
                    explanation: generateProjectExplanation(user, project, score),
                };
            })
    );

    // Sort by score and return top recommendations
    return {
        profileComplete: true,
        recommendations: recommendations
            .filter(r => r.score.overall > 0.2)
            .sort((a, b) => b.score.overall - a.score.overall)
            .slice(0, limit),
    };
};

/**
 * Calculate comprehensive project match score
 */
const calculateProjectMatchScore = async (user, project, userSkillIds, userSoftSkillIds) => {
    // 1. Skill matching (40%)
    const skillScore = calculateProjectSkillScore(
        project,
        userSkillIds,
        userSoftSkillIds
    );

    // 2. Experience relevance (25%)
    const experienceScore = calculateExperienceScore(
        user.experiences,
        {
            requiredYears: extractRequiredExperience(project.description),
            preferredLevel: extractSeniorityLevel(project.description),
        }
    );

    // 3. Semantic similarity (20%)
    const semanticScore = await calculateProjectSemanticScore(user, project);

    // 4. Team diversity bonus (10%)
    const teamDiversityScore = calculateTeamDiversityScore(project, user);

    // 5. Recency bonus (5%)
    const recencyScore = calculateProjectRecencyScore(project);

    // Weighted final score
    const overall = (
        skillScore * 0.40 +
        experienceScore * 0.25 +
        semanticScore * 0.20 +
        teamDiversityScore * 0.10 +
        recencyScore * 0.05
    );

    return {
        overall: Math.min(1, Math.max(0, overall)),
        breakdown: {
            skill: skillScore,
            experience: experienceScore,
            semantic: semanticScore,
            teamDiversity: teamDiversityScore,
            recency: recencyScore,
        },
    };
};

/**
 * Calculate skill match score for a project
 */
const calculateProjectSkillScore = (project, userSkillIds, userSoftSkillIds) => {
    const requiredSkills = project.project_required_skills.map(s => s.skill_id);
    const requiredSoftSkills = project.project_required_soft_skills.map(s => s.soft_skill_id);

    if (requiredSkills.length === 0 && requiredSoftSkills.length === 0) {
        return 0.5; // Neutral if no requirements
    }

    // Technical skills match
    const matchedTechSkills = requiredSkills.filter(id => userSkillIds.includes(id)).length;
    const techScore = requiredSkills.length > 0 ? matchedTechSkills / requiredSkills.length : 0;

    // Soft skills match
    const matchedSoftSkills = requiredSoftSkills.filter(id => userSoftSkillIds.includes(id)).length;
    const softScore = requiredSoftSkills.length > 0 ? matchedSoftSkills / requiredSoftSkills.length : 0;

    // Weighted combination (technical skills more important)
    return techScore * 0.7 + softScore * 0.3;
};

/**
 * Calculate semantic similarity between user profile and project
 */
const calculateProjectSemanticScore = async (user, project) => {
    try {
        const userProfile = [
            user.profiles?.headline || '',
            user.profiles?.bio || '',
            user.user_skills?.map(s => s.skills?.name).join(' ') || '',
        ].join(' ').toLowerCase();

        const projectDescription = [
            project.title || '',
            project.description || '',
            project.tags?.join(' ') || '',
        ].join(' ').toLowerCase();

        // Simple keyword overlap (placeholder for actual embedding-based similarity)
        const userWords = new Set(userProfile.split(/\s+/).filter(w => w.length > 3));
        const projectWords = projectDescription.split(/\s+/).filter(w => w.length > 3);

        const matches = projectWords.filter(w => userWords.has(w)).length;
        const similarity = matches / Math.max(1, projectWords.length);

        return Math.min(1, similarity * 2); // Scale up for better distribution
    } catch (error) {
        console.error('Semantic score calculation failed:', error);
        return 0.5;
    }
};

/**
 * Calculate team diversity score - bonus for diverse teams
 */
const calculateTeamDiversityScore = (project, user) => {
    const currentMembers = project.project_members || [];

    if (currentMembers.length === 0) {
        return 0.5; // New project, neutral score
    }

    // Bonus for joining teams with different skills
    const memberSkills = currentMembers.flatMap(member =>
        member.users?.user_skills?.map(s => s.skill_id) || []
    );

    const uniqueSkills = new Set(memberSkills);
    const userUniqueSkills = user.user_skills?.filter(s =>
        !uniqueSkills.has(s.skill_id)
    ).length || 0;

    // Higher score if user brings unique skills
    return Math.min(1, userUniqueSkills / 5);
};

/**
 * Calculate recency score - newer projects get slight bonus
 */
const calculateProjectRecencyScore = (project) => {
    const created = new Date(project.created_at);
    const now = new Date();
    const daysOld = (now - created) / (1000 * 60 * 60 * 24);

    // Projects less than 30 days old get full score
    return Math.max(0, 1 - daysOld / 90);
};

/**
 * Generate human-readable explanation for project recommendation
 */
const generateProjectExplanation = (user, project, score) => {
    const explanations = [];

    if (score.breakdown.skill > 0.7) {
        explanations.push('Excellent skill match');
    } else if (score.breakdown.skill > 0.4) {
        explanations.push('Good skill alignment');
    }

    if (score.breakdown.experience > 0.7) {
        explanations.push('Your experience level fits well');
    }

    if (project.project_members.length === 0) {
        explanations.push('Be one of the first members');
    }

    if (score.breakdown.teamDiversity > 0.6) {
        explanations.push('You bring unique skills to the team');
    }

    return explanations.length > 0
        ? explanations.join('. ')
        : 'This project aligns with your profile';
};

/**
 * Extract required years of experience from project description
 */
const extractRequiredExperience = (description) => {
    if (!description) return 0;

    const match = description.match(/(\d+)\+?\s*years?/i);
    return match ? parseInt(match[1]) : 0;
};

/**
 * Extract seniority level from project description
 */
const extractSeniorityLevel = (description) => {
    if (!description) return null;

    const lower = description.toLowerCase();
    if (lower.includes('senior') || lower.includes('lead')) return 'senior';
    if (lower.includes('junior') || lower.includes('entry')) return 'junior';
    if (lower.includes('mid') || lower.includes('middle')) return 'mid';

    return null;
};
