import prisma from '../../database/prisma.js';

const interviewInclude = {
  applicant: {
    select: {
      id: true,
      username: true,
      profiles: true,
    },
  },
  interviewer: {
    select: {
      id: true,
      username: true,
      profiles: true,
    },
  },
};

const getDisplayName = (user) => {
  const profile = user?.profiles;
  if (!profile) {
    return user?.username || 'Unknown';
  }

  const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();
  return fullName || user?.username || 'Unknown';
};

const mapInterview = (interview) => ({
  id: interview.id,
  project_id: interview.project_id,
  applicant_id: interview.applicant_id,
  applicant: interview.applicant,
  interviewer_id: interview.interviewer_id,
  interviewer: interview.interviewer,
  scheduled_at: interview.scheduled_at,
  duration_minutes: interview.duration_minutes,
  status: interview.status,
  interview_type: interview.interview_type,
  meeting_url: interview.meeting_url,
  notes: interview.notes,
  rating: interview.rating,
  decision: interview.decision,
  created_at: interview.created_at,
  updated_at: interview.updated_at,
});

export const scheduleInterview = async (userId, projectId, interviewData) => {
  const {
    applicant_id,
    interviewer_id,
    scheduled_at,
    duration_minutes = 60,
    interview_type = 'video',
    meeting_url,
    notes,
  } = interviewData;

  // Check user permissions (only project owners/admins can schedule interviews)
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canScheduleInterview = ['owner', 'admin'].includes(member.permission_level);
  if (!canScheduleInterview) {
    throw new Error('You do not have permission to schedule interviews in this project');
  }

  // Check if project has interviews enabled
  const project = await prisma.projects.findUnique({
    where: { id: projectId },
    select: { interview_enabled: true },
  });

  if (!project.interview_enabled) {
    throw new Error('This project does not have interviews enabled');
  }

  // Check if applicant is a project member
  const applicant = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: applicant_id,
      },
    },
  });

  if (!applicant) {
    throw new Error('Applicant is not a member of this project');
  }

  // Check if interviewer is specified and is a project member
  if (interviewer_id) {
    const interviewer = await prisma.project_members.findUnique({
      where: {
        project_id_user_id: {
          project_id: projectId,
          user_id: interviewer_id,
        },
      },
    });

    if (!interviewer) {
      throw new Error('Interviewer is not a member of this project');
    }
  }

  const interview = await prisma.project_interviews.create({
    data: {
      project_id: projectId,
      applicant_id,
      interviewer_id,
      scheduled_at: scheduled_at ? new Date(scheduled_at) : null,
      duration_minutes,
      interview_type,
      meeting_url,
      notes,
    },
    include: interviewInclude,
  });

  return mapInterview(interview);
};

export const getProjectInterviews = async (projectId, userId, filters = {}) => {
  const { status, applicant_id, interviewer_id } = filters;

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewInterviews = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewInterviews) {
    throw new Error('You do not have permission to view interviews in this project');
  }

  const where = {
    project_id: projectId,
    ...(status && { status }),
    ...(applicant_id && { applicant_id }),
    ...(interviewer_id && { interviewer_id }),
  };

  const interviews = await prisma.project_interviews.findMany({
    where,
    include: interviewInclude,
    orderBy: { scheduled_at: 'asc' },
  });

  return interviews.map(mapInterview);
};

export const getInterviewById = async (userId, interviewId) => {
  const interview = await prisma.project_interviews.findUnique({
    where: { id: interviewId },
    include: interviewInclude,
  });

  if (!interview) {
    throw new Error('Interview not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: interview.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewInterviews = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewInterviews) {
    throw new Error('You do not have permission to view interviews in this project');
  }

  // Additional permission check: users can only view their own interviews unless they're admin/owner
  const isOwnerOrAdmin = ['owner', 'admin'].includes(member.permission_level);
  const isApplicant = interview.applicant_id === userId;
  const isInterviewer = interview.interviewer_id === userId;

  if (!isOwnerOrAdmin && !isApplicant && !isInterviewer) {
    throw new Error('You do not have permission to view this interview');
  }

  return mapInterview(interview);
};

export const updateInterview = async (userId, interviewId, updateData) => {
  const {
    scheduled_at,
    duration_minutes,
    interview_type,
    meeting_url,
    notes,
    status,
    rating,
    decision,
  } = updateData;

  // Get the interview first to check permissions
  const existingInterview = await prisma.project_interviews.findUnique({
    where: { id: interviewId },
    select: { project_id: true, applicant_id: true, interviewer_id: true },
  });

  if (!existingInterview) {
    throw new Error('Interview not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingInterview.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const isOwnerOrAdmin = ['owner', 'admin'].includes(member.permission_level);
  const isApplicant = existingInterview.applicant_id === userId;
  const isInterviewer = existingInterview.interviewer_id === userId;

  // Permission check logic
  const canUpdateInterview = isOwnerOrAdmin || isApplicant || isInterviewer;
  if (!canUpdateInterview) {
    throw new Error('You do not have permission to update this interview');
  }

  // Different permission levels for different fields
  const updateFields = {};
  
  // Only owners/admins can update scheduling details
  if (isOwnerOrAdmin) {
    if (scheduled_at !== undefined) updateFields.scheduled_at = scheduled_at ? new Date(scheduled_at) : null;
    if (duration_minutes !== undefined) updateFields.duration_minutes = duration_minutes;
    if (interview_type !== undefined) updateFields.interview_type = interview_type;
    if (meeting_url !== undefined) updateFields.meeting_url = meeting_url;
    if (notes !== undefined) updateFields.notes = notes;
  }

  // Anyone involved can update status (for confirming completion, cancellation, etc.)
  if (status !== undefined) {
    // Applicants can cancel, interviewers can complete/no-show
    const allowedStatuses = [];
    
    if (isApplicant) {
      allowedStatuses.push('cancelled');
    }
    
    if (isInterviewer) {
      allowedStatuses.push('completed', 'no_show');
    }
    
    if (isOwnerOrAdmin) {
      allowedStatuses.push('scheduled', 'completed', 'cancelled', 'no_show');
    }

    if (!allowedStatuses.includes(status)) {
      throw new Error('You do not have permission to set this status');
    }

    updateFields.status = status;
  }

  // Only interviewers can provide ratings
  if (isInterviewer && rating !== undefined) {
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }
    updateFields.rating = rating;
  }

  // Only owners/admins can make final decisions
  if (isOwnerOrAdmin && decision !== undefined) {
    const validDecisions = ['hired', 'rejected', 'pending'];
    if (!validDecisions.includes(decision)) {
      throw new Error('Invalid decision value');
    }
    updateFields.decision = decision;
  }

  const interview = await prisma.project_interviews.update({
    where: { id: interviewId },
    data: updateFields,
    include: interviewInclude,
  });

  return mapInterview(interview);
};

export const cancelInterview = async (userId, interviewId, reason) => {
  // Get the interview first to check permissions
  const existingInterview = await prisma.project_interviews.findUnique({
    where: { id: interviewId },
    select: { project_id: true, applicant_id: true, interviewer_id: true },
  });

  if (!existingInterview) {
    throw new Error('Interview not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingInterview.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const isOwnerOrAdmin = ['owner', 'admin'].includes(member.permission_level);
  const isApplicant = existingInterview.applicant_id === userId;
  const isInterviewer = existingInterview.interviewer_id === userId;

  // Permission check logic
  const canCancelInterview = isOwnerOrAdmin || isApplicant || isInterviewer;
  if (!canCancelInterview) {
    throw new Error('You do not have permission to cancel this interview');
  }

  const interview = await prisma.project_interviews.update({
    where: { id: interviewId },
    data: {
      status: 'cancelled',
      notes: reason ? `${existingInterview.notes || ''}\n\nCancelled: ${reason}` : (existingInterview.notes || '') + '\n\nCancelled',
    },
    include: interviewInclude,
  });

  return mapInterview(interview);
};

export const completeInterview = async (userId, interviewId, completionData) => {
  const {
    rating,
    decision,
    notes,
  } = completionData;

  // Get the interview first to check permissions
  const existingInterview = await prisma.project_interviews.findUnique({
    where: { id: interviewId },
    select: { project_id: true, interviewer_id: true, status: true },
  });

  if (!existingInterview) {
    throw new Error('Interview not found');
  }

  if (existingInterview.status !== 'scheduled') {
    throw new Error('Interview cannot be completed - current status is not scheduled');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingInterview.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const isOwnerOrAdmin = ['owner', 'admin'].includes(member.permission_level);
  const isInterviewer = existingInterview.interviewer_id === userId;

  // Only interviewers or owners/admins can complete interviews
  if (!isOwnerOrAdmin && !isInterviewer) {
    throw new Error('You do not have permission to complete this interview');
  }

  if (rating !== undefined && (rating < 1 || rating > 5)) {
    throw new Error('Rating must be between 1 and 5');
  }

  const validDecisions = ['hired', 'rejected', 'pending'];
  if (decision && !validDecisions.includes(decision)) {
    throw new Error('Invalid decision value');
  }

  const updateFields = {
    status: 'completed',
  };

  if (rating !== undefined) {
    updateFields.rating = rating;
  }

  if (decision !== undefined) {
    updateFields.decision = decision;
  }

  if (notes !== undefined) {
    updateFields.notes = notes;
  }

  const interview = await prisma.project_interviews.update({
    where: { id: interviewId },
    data: updateFields,
    include: interviewInclude,
  });

  return mapInterview(interview);
};

export const getInterviewSlots = async (projectId, userId, date) => {
  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: projectId,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewInterviews = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewInterviews) {
    throw new Error('You do not have permission to view interview slots in this project');
  }

  // Get all interviews for the specified date
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const interviews = await prisma.project_interviews.findMany({
    where: {
      project_id: projectId,
      scheduled_at: {
        gte: startOfDay,
        lte: endOfDay,
      },
      status: 'scheduled',
    },
    select: {
      scheduled_at: true,
      duration_minutes: true,
      interviewer_id: true,
    },
    orderBy: { scheduled_at: 'asc' },
  });

  // Convert interviews to time slots
  const timeSlots = interviews.map(interview => ({
    start_time: interview.scheduled_at,
    end_time: new Date(interview.scheduled_at.getTime() + interview.duration_minutes * 60 * 1000),
    interviewer_id: interview.interviewer_id,
    duration_minutes: interview.duration_minutes,
  }));

  return timeSlots;
};
