import prisma from '../../database/prisma.js';

const discussionInclude = {
  users: {
    select: {
      id: true,
      username: true,
      profiles: true,
    },
  },
  discussion_replies: {
    include: {
      users: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
    },
    orderBy: {
      created_at: 'asc',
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

const mapDiscussion = (discussion) => ({
  id: discussion.id,
  project_id: discussion.project_id,
  user_id: discussion.user_id,
  title: discussion.title,
  content: discussion.content,
  category: discussion.category,
  is_pinned: discussion.is_pinned,
  is_locked: discussion.is_locked,
  reply_count: discussion.reply_count,
  last_reply_at: discussion.last_reply_at,
  created_at: discussion.created_at,
  updated_at: discussion.updated_at,
  users: discussion.users,
  replies: discussion.discussion_replies?.map(reply => ({
    id: reply.id,
    discussion_id: reply.discussion_id,
    user_id: reply.user_id,
    content: reply.content,
    parent_reply_id: reply.parent_reply_id,
    created_at: reply.created_at,
    updated_at: reply.updated_at,
    users: reply.users,
  })) || [],
});

export const createDiscussion = async (userId, projectId, discussionData) => {
  const {
    title,
    content,
    category = 'general',
    is_pinned = false,
  } = discussionData;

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

  const canCreateDiscussion = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!canCreateDiscussion) {
    throw new Error('You do not have permission to create discussions in this project');
  }

  const discussion = await prisma.project_discussions.create({
    data: {
      project_id: projectId,
      user_id: userId,
      title,
      content,
      category,
      is_pinned,
    },
    include: discussionInclude,
  });

  return mapDiscussion(discussion);
};

export const getProjectDiscussions = async (projectId, userId, filters = {}) => {
  const { category, search, is_pinned } = filters;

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

  const canViewDiscussions = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewDiscussions) {
    throw new Error('You do not have permission to view discussions in this project');
  }

  const where = {
    project_id: projectId,
    ...(category && { category }),
    ...(is_pinned !== undefined && { is_pinned }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ],
    }),
  };

  const discussions = await prisma.project_discussions.findMany({
    where,
    include: discussionInclude,
    orderBy: [
      { is_pinned: 'desc' },
      { last_reply_at: 'desc' },
      { created_at: 'desc' },
    ],
  });

  return discussions.map(mapDiscussion);
};

export const getDiscussionById = async (userId, discussionId) => {
  const discussion = await prisma.project_discussions.findUnique({
    where: { id: discussionId },
    include: discussionInclude,
  });

  if (!discussion) {
    throw new Error('Discussion not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: discussion.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewDiscussions = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewDiscussions) {
    throw new Error('You do not have permission to view discussions in this project');
  }

  return mapDiscussion(discussion);
};

export const updateDiscussion = async (userId, discussionId, updateData) => {
  const {
    title,
    content,
    category,
    is_pinned,
    is_locked,
  } = updateData;

  // Get the discussion first to check permissions
  const existingDiscussion = await prisma.project_discussions.findUnique({
    where: { id: discussionId },
    select: { project_id: true, user_id: true },
  });

  if (!existingDiscussion) {
    throw new Error('Discussion not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingDiscussion.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isDiscussionCreator = existingDiscussion.user_id === userId;
  const isAdmin = member.permission_level === 'admin';
  const isOwner = member.permission_level === 'owner';

  const canEditDiscussion = isDiscussionCreator || isAdmin || isOwner;
  if (!canEditDiscussion) {
    throw new Error('You do not have permission to edit this discussion');
  }

  const updateFields = {};
  if (title !== undefined) updateFields.title = title;
  if (content !== undefined) updateFields.content = content;
  if (category !== undefined) updateFields.category = category;
  if (is_pinned !== undefined) updateFields.is_pinned = is_pinned;
  if (is_locked !== undefined && (isAdmin || isOwner)) {
    updateFields.is_locked = is_locked;
  }

  const discussion = await prisma.project_discussions.update({
    where: { id: discussionId },
    data: updateFields,
    include: discussionInclude,
  });

  return mapDiscussion(discussion);
};

export const deleteDiscussion = async (userId, discussionId) => {
  // Get the discussion first to check permissions
  const existingDiscussion = await prisma.project_discussions.findUnique({
    where: { id: discussionId },
    select: { project_id: true, user_id: true },
  });

  if (!existingDiscussion) {
    throw new Error('Discussion not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingDiscussion.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isDiscussionCreator = existingDiscussion.user_id === userId;
  const isAdmin = member.permission_level === 'admin';
  const isOwner = member.permission_level === 'owner';

  const canDeleteDiscussion = isDiscussionCreator || isAdmin || isOwner;
  if (!canDeleteDiscussion) {
    throw new Error('You do not have permission to delete this discussion');
  }

  await prisma.project_discussions.delete({
    where: { id: discussionId },
  });

  return { success: true };
};

export const addDiscussionReply = async (userId, discussionId, content, parentReplyId = null) => {
  // Check if discussion exists and is not locked
  const discussion = await prisma.project_discussions.findUnique({
    where: { id: discussionId },
    select: { project_id: true, is_locked: true },
  });

  if (!discussion) {
    throw new Error('Discussion not found');
  }

  if (discussion.is_locked) {
    throw new Error('Discussion is locked and cannot accept new replies');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: discussion.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canReply = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canReply) {
    throw new Error('You do not have permission to reply to discussions');
  }

  const reply = await prisma.discussion_replies.create({
    data: {
      discussion_id: discussionId,
      user_id: userId,
      content,
      parent_reply_id: parentReplyId,
    },
    include: {
      users: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
    },
  });

  // Update discussion reply count and last reply timestamp
  await prisma.project_discussions.update({
    where: { id: discussionId },
    data: {
      reply_count: {
        increment: 1,
      },
      last_reply_at: new Date(),
    },
  });

  return {
    id: reply.id,
    discussion_id: reply.discussion_id,
    user_id: reply.user_id,
    content: reply.content,
    parent_reply_id: reply.parent_reply_id,
    created_at: reply.created_at,
    updated_at: reply.updated_at,
    users: reply.users,
  };
};

export const updateDiscussionReply = async (userId, replyId, content) => {
  // Get the reply first to check permissions
  const existingReply = await prisma.discussion_replies.findUnique({
    where: { id: replyId },
    include: {
      project_discussions: {
        select: { project_id: true },
      },
    },
  });

  if (!existingReply) {
    throw new Error('Reply not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingReply.project_discussions.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isReplyCreator = existingReply.user_id === userId;
  const isAdmin = member.permission_level === 'admin';
  const isOwner = member.permission_level === 'owner';

  const canEditReply = isReplyCreator || isAdmin || isOwner;
  if (!canEditReply) {
    throw new Error('You do not have permission to edit this reply');
  }

  const reply = await prisma.discussion_replies.update({
    where: { id: replyId },
    data: { content },
    include: {
      users: {
        select: {
          id: true,
          username: true,
          profiles: true,
        },
      },
    },
  });

  return {
    id: reply.id,
    discussion_id: reply.discussion_id,
    user_id: reply.user_id,
    content: reply.content,
    parent_reply_id: reply.parent_reply_id,
    created_at: reply.created_at,
    updated_at: reply.updated_at,
    users: reply.users,
  };
};

export const deleteDiscussionReply = async (userId, replyId) => {
  // Get the reply first to check permissions
  const existingReply = await prisma.discussion_replies.findUnique({
    where: { id: replyId },
    include: {
      project_discussions: {
        select: { project_id: true },
      },
    },
  });

  if (!existingReply) {
    throw new Error('Reply not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingReply.project_discussions.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isReplyCreator = existingReply.user_id === userId;
  const isAdmin = member.permission_level === 'admin';
  const isOwner = member.permission_level === 'owner';

  const canDeleteReply = isReplyCreator || isAdmin || isOwner;
  if (!canDeleteReply) {
    throw new Error('You do not have permission to delete this reply');
  }

  // Check if reply has child replies
  const childReplies = await prisma.discussion_replies.findMany({
    where: { parent_reply_id: replyId },
    select: { id: true },
  });

  if (childReplies.length > 0) {
    throw new Error('Cannot delete reply that has child replies');
  }

  await prisma.discussion_replies.delete({
    where: { id: replyId },
  });

  // Update discussion reply count
  await prisma.project_discussions.update({
    where: { id: existingReply.discussion_id },
    data: {
      reply_count: {
        decrement: 1,
      },
    },
  });

  return { success: true };
};
