import path from 'path';

const MIME_EXTENSION_MAP = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

export const resolveFileExtension = ({ originalname, filename, mimeType, mimetype } = {}) => {
  const fromOriginal = path.extname(originalname || '').toLowerCase();
  if (fromOriginal) return fromOriginal;

  const fromFilename = path.extname(filename || '').toLowerCase();
  if (fromFilename) return fromFilename;

  return MIME_EXTENSION_MAP[mimeType || mimetype] || '';
};

export const buildStoredDocumentFilename = ({ documentId, originalname, filename, mimeType, mimetype }) => {
  const extension = resolveFileExtension({ originalname, filename, mimeType, mimetype });
  return `${documentId}${extension}`;
};

export const buildDocumentDisplayName = ({ id, stored_filename, mime_type, original_filename }) => {
  const extension = resolveFileExtension({
    filename: stored_filename || original_filename,
    mimeType: mime_type,
  });
  const shortId = (id || path.basename(stored_filename || original_filename || '', extension)).slice(0, 8) || 'document';
  return `document-${shortId}${extension}`;
};
