import { extractTextFromPDF, performOCR } from './document.ocr.js';

/**
 * Universal document parser
 */
export const parseDocument = async (filePath, mimeType) => {
  if (mimeType === 'application/pdf') {
    return await extractTextFromPDF(filePath);
  } else if (mimeType.startsWith('image/')) {
    return await performOCR(filePath);
  }
  throw new Error('Unsupported mime type for parsing');
};
