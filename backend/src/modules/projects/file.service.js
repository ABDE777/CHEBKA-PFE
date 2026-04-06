import prisma from '../../database/prisma.js';
import fs from 'fs/promises';
import path from 'path';

const fileInclude = {
  uploaded_by_user: {
    select: {
      id: true,
      username: true,
      profiles: true,
    },
  },
  parent_file: {
    select: {
      id: true,
      file_name: true,
      version: true,
    },
  },
  file_versions: {
    select: {
      id: true,
      file_name: true,
      version: true,
      created_at: true,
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

const mapProjectFile = (file) => ({
  id: file.id,
  project_id: file.project_id,
  uploaded_by: file.uploaded_by,
  uploaded_by_user: file.uploaded_by_user,
  file_name: file.file_name,
  original_name: file.original_name,
  file_url: file.file_url,
  file_size: file.file_size,
  mime_type: file.mime_type,
  description: file.description,
  version: file.version,
  parent_file_id: file.parent_file_id,
  parent_file: file.parent_file,
  folder_path: file.folder_path,
  tags: file.tags,
  is_public: file.is_public,
  download_count: file.download_count,
  created_at: file.created_at,
  updated_at: file.updated_at,
  file_versions: file.file_versions || [],
});

export const uploadProjectFile = async (userId, projectId, fileData) => {
  const {
    file_name,
    original_name,
    file_url,
    file_size,
    mime_type,
    description,
    folder_path = '',
    tags = [],
    is_public = true,
    parent_file_id = null,
  } = fileData;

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

  const canUploadFiles = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!canUploadFiles) {
    throw new Error('You do not have permission to upload files to this project');
  }

  // If parent_file_id is provided, check if it exists and belongs to the project
  if (parent_file_id) {
    const parentFile = await prisma.project_files.findUnique({
      where: { id: parent_file_id },
      select: { project_id: true },
    });

    if (!parentFile || parentFile.project_id !== projectId) {
      throw new Error('Parent file not found in this project');
    }

    // Get the next version number
    const latestVersion = await prisma.project_files.findFirst({
      where: {
        parent_file_id,
        project_id: projectId,
      },
      select: { version: true },
      orderBy: { version: 'desc' },
    });

    const nextVersion = latestVersion ? latestVersion.version + 1 : 2;
  }

  const file = await prisma.project_files.create({
    data: {
      project_id: projectId,
      uploaded_by: userId,
      file_name,
      original_name,
      file_url,
      file_size,
      mime_type,
      description,
      folder_path,
      tags,
      is_public,
      parent_file_id,
      version: parent_file_id ? nextVersion : 1,
    },
    include: fileInclude,
  });

  return mapProjectFile(file);
};

export const getProjectFiles = async (projectId, userId, filters = {}) => {
  const { folder_path, search, mime_type: mimeTypeFilter, tags: tagsFilter } = filters;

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

  const canViewFiles = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewFiles) {
    throw new Error('You do not have permission to view files in this project');
  }

  const where = {
    project_id: projectId,
    ...(folder_path !== undefined && { folder_path }),
    ...(mimeTypeFilter && { mime_type: mimeTypeFilter }),
    ...(search && {
      OR: [
        { file_name: { contains: search, mode: 'insensitive' } },
        { original_name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(tagsFilter && tagsFilter.length > 0 && {
      tags: {
        hasSome: tagsFilter,
      },
    }),
  };

  const files = await prisma.project_files.findMany({
    where,
    include: fileInclude,
    orderBy: [
      { folder_path: 'asc' },
      { file_name: 'asc' },
      { created_at: 'desc' },
    ],
  });

  return files.map(mapProjectFile);
};

export const getProjectFileById = async (userId, fileId) => {
  const file = await prisma.project_files.findUnique({
    where: { id: fileId },
    include: fileInclude,
  });

  if (!file) {
    throw new Error('File not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: file.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewFiles = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewFiles) {
    throw new Error('You do not have permission to view files in this project');
  }

  // Check if file is public or user has elevated permissions
  const canViewPrivateFiles = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!file.is_public && !canViewPrivateFiles) {
    throw new Error('You do not have permission to view this file');
  }

  return mapProjectFile(file);
};

export const updateProjectFile = async (userId, fileId, updateData) => {
  const {
    file_name,
    description,
    folder_path,
    tags,
    is_public,
  } = updateData;

  // Get the file first to check permissions
  const existingFile = await prisma.project_files.findUnique({
    where: { id: fileId },
    select: { project_id: true, uploaded_by: true },
  });

  if (!existingFile) {
    throw new Error('File not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingFile.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isFileUploader = existingFile.uploaded_by === userId;
  const isAdmin = member.permission_level === 'admin';
  const isOwner = member.permission_level === 'owner';

  const canEditFile = isFileUploader || isAdmin || isOwner;
  if (!canEditFile) {
    throw new Error('You do not have permission to edit this file');
  }

  const updateFields = {};
  if (file_name !== undefined) updateFields.file_name = file_name;
  if (description !== undefined) updateFields.description = description;
  if (folder_path !== undefined) updateFields.folder_path = folder_path;
  if (tags !== undefined) updateFields.tags = tags;
  if (is_public !== undefined && (isAdmin || isOwner)) {
    updateFields.is_public = is_public;
  }

  const file = await prisma.project_files.update({
    where: { id: fileId },
    data: updateFields,
    include: fileInclude,
  });

  return mapProjectFile(file);
};

export const deleteProjectFile = async (userId, fileId) => {
  // Get the file first to check permissions
  const existingFile = await prisma.project_files.findUnique({
    where: { id: fileId },
    select: { project_id: true, uploaded_by: true },
  });

  if (!existingFile) {
    throw new Error('File not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: existingFile.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  // Permission check logic
  const isFileUploader = existingFile.uploaded_by === userId;
  const isAdmin = member.permission_level === 'admin';
  const isOwner = member.permission_level === 'owner';

  const canDeleteFile = isFileUploader || isAdmin || isOwner;
  if (!canDeleteFile) {
    throw new Error('You do not have permission to delete this file');
  }

  // Check if file has child versions
  const childFiles = await prisma.project_files.findMany({
    where: { parent_file_id: fileId },
    select: { id: true },
  });

  if (childFiles.length > 0) {
    throw new Error('Cannot delete file that has child versions');
  }

  // Delete actual file from storage (optional - you might want to implement this)
  try {
    const filePath = path.join(process.env.UPLOAD_PATH || 'uploads', existingFile.file_name);
    await fs.unlink(filePath);
  } catch (error) {
    console.warn('Failed to delete physical file:', error.message);
  }

  await prisma.project_files.delete({
    where: { id: fileId },
  });

  return { success: true };
};

export const downloadProjectFile = async (userId, fileId) => {
  // Get the file first to check permissions
  const file = await prisma.project_files.findUnique({
    where: { id: fileId },
    select: { project_id: true, file_url: true, is_public: true },
  });

  if (!file) {
    throw new Error('File not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: file.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewFiles = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewFiles) {
    throw new Error('You do not have permission to download files from this project');
  }

  // Check if file is public or user has elevated permissions
  const canViewPrivateFiles = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!file.is_public && !canViewPrivateFiles) {
    throw new Error('You do not have permission to download this file');
  }

  // Increment download count
  await prisma.project_files.update({
    where: { id: fileId },
    data: {
      download_count: {
        increment: 1,
      },
    },
  });

  return {
    file_url: file.file_url,
    download_count: file.download_count + 1,
  };
};

export const createFileVersion = async (userId, fileId, fileData) => {
  const {
    file_url,
    file_size,
    mime_type,
    description,
  } = fileData;

  // Get the original file first
  const originalFile = await prisma.project_files.findUnique({
    where: { id: fileId },
    select: { 
      project_id: true, 
      file_name: true, 
      original_name: true, 
      folder_path: true, 
      tags: true, 
      is_public: true,
      version: true,
    },
  });

  if (!originalFile) {
    throw new Error('Original file not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: originalFile.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canUploadFiles = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!canUploadFiles) {
    throw new Error('You do not have permission to upload files to this project');
  }

  // Get the next version number
  const latestVersion = await prisma.project_files.findFirst({
    where: {
      parent_file_id: fileId,
      project_id: originalFile.project_id,
    },
    select: { version: true },
    orderBy: { version: 'desc' },
  });

  const nextVersion = latestVersion ? latestVersion.version + 1 : 2;

  const newFile = await prisma.project_files.create({
    data: {
      project_id: originalFile.project_id,
      uploaded_by: userId,
      file_name: `v${nextVersion}_${originalFile.file_name}`,
      original_name: originalFile.original_name,
      file_url,
      file_size,
      mime_type,
      description: description || originalFile.description,
      folder_path: originalFile.folder_path,
      tags: originalFile.tags,
      is_public: originalFile.is_public,
      parent_file_id: fileId,
      version: nextVersion,
    },
    include: fileInclude,
  });

  return mapProjectFile(newFile);
};

export const getFileVersions = async (userId, fileId) => {
  // Get the file first to check permissions
  const file = await prisma.project_files.findUnique({
    where: { id: fileId },
    select: { project_id: true, is_public: true },
  });

  if (!file) {
    throw new Error('File not found');
  }

  // Check user permissions
  const member = await prisma.project_members.findUnique({
    where: {
      project_id_user_id: {
        project_id: file.project_id,
        user_id: userId,
      },
    },
    select: { permission_level: true },
  });

  if (!member) {
    throw new Error('You are not a member of this project');
  }

  const canViewFiles = ['owner', 'admin', 'member', 'viewer'].includes(member.permission_level);
  if (!canViewFiles) {
    throw new Error('You do not have permission to view files in this project');
  }

  // Check if file is public or user has elevated permissions
  const canViewPrivateFiles = ['owner', 'admin', 'member'].includes(member.permission_level);
  if (!file.is_public && !canViewPrivateFiles) {
    throw new Error('You do not have permission to view this file');
  }

  const versions = await prisma.project_files.findMany({
    where: {
      OR: [
        { id: fileId },
        { parent_file_id: fileId },
      ],
      project_id: file.project_id,
    },
    include: fileInclude,
    orderBy: { version: 'asc' },
  });

  return versions.map(mapProjectFile);
};
