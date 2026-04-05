import fs from 'fs';
import path from 'path';
import multer from 'multer';
import * as documentRepo from './document.repository.js';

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
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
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

export const uploadDocument = async (userId, fileDetails) => {
  if (!fileDetails) throw new Error('No file provided');

  const extension = path.extname(fileDetails.originalname || '').toLowerCase();
  const isResumeDocument =
    fileDetails.mimetype === 'application/pdf' ||
    fileDetails.mimetype === 'application/msword' ||
    fileDetails.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    ['.pdf', '.doc', '.docx'].includes(extension);

  const docType = isResumeDocument ? 'cv' : 'other';

  // Save document reference with metadata to the database
  return await documentRepo.create({
    owner_user_id: userId,
    document_type: docType,
    file_url: fileDetails.path,
    original_filename: fileDetails.originalname,
    stored_filename: fileDetails.filename,
    file_size: fileDetails.size,
    mime_type: fileDetails.mimetype,
    parse_status: 'pending',
    embedding_status: 'pending',
  });
};

export const getUserDocuments = async (userId) => {
  return await documentRepo.findByUserId(userId);
};
