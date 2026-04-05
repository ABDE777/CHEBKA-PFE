import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { randomUUID } from 'crypto';
import * as documentRepo from './document.repository.js';
import { buildStoredDocumentFilename, resolveFileExtension } from './documentNaming.js';

// Setup basic local storage for PDF/Image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/documents';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const documentId = req.documentId || randomUUID();
    req.documentId = documentId;
    cb(null, buildStoredDocumentFilename({ documentId, originalname: file.originalname, mimetype: file.mimetype }));
  }
});

// Multer upload middleware
export const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname || '').toLowerCase();
    const allowedExtensions = new Set(['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.webp']);
    const allowedMimeTypes = new Set([
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]);

    if (allowedMimeTypes.has(file.mimetype) || file.mimetype.startsWith('image/') || allowedExtensions.has(extension)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, DOCX, and image files are allowed'), false);
    }
  }
});

export const uploadDocument = async (userId, fileDetails, documentId) => {
  if (!fileDetails) throw new Error('No file provided');

  const resolvedDocumentId = documentId || randomUUID();
  const extension = resolveFileExtension({ originalname: fileDetails.originalname, filename: fileDetails.filename, mimetype: fileDetails.mimetype });
  const isResumeDocument =
    fileDetails.mimetype === 'application/pdf' ||
    fileDetails.mimetype === 'application/msword' ||
    fileDetails.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    ['.pdf', '.doc', '.docx'].includes(extension);

  const docType = isResumeDocument ? 'cv' : 'other';
  const storedFilename =
    fileDetails.filename || buildStoredDocumentFilename({ documentId: resolvedDocumentId, originalname: fileDetails.originalname, mimetype: fileDetails.mimetype });

  // Save document reference with metadata to the database
  return await documentRepo.create({
    id: resolvedDocumentId,
    owner_user_id: userId,
    document_type: docType,
    file_url: fileDetails.path,
    original_filename: storedFilename,
    stored_filename: storedFilename,
    file_size: fileDetails.size,
    mime_type: fileDetails.mimetype,
    parse_status: 'pending',
    embedding_status: 'pending',
  });
};

export const getUserDocuments = async (userId) => {
  return await documentRepo.findByUserId(userId);
};
