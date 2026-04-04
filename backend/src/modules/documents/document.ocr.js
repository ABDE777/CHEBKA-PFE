import fs from 'fs';
import Tesseract from 'tesseract.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

/**
 * Extracts text from an image (PNG, JPEG, etc.) using Tesseract.js
 * @param {string} filePath 
 */
export const extractTextFromImage = async (filePath) => {
  try {
    const { data: { text } } = await Tesseract.recognize(filePath, 'fra+eng', {
      logger: m => console.log(m) // Optional: logs progress
    });
    return text;
  } catch (error) {
    console.error('Tesseract OCR error:', error);
    throw new Error('Failed to extract text from image');
  }
};

/**
 * Extracts text from a standard PDF using pdf-parse
 * @param {string} filePath 
 */
export const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('PDF Parse error:', error);
    throw new Error('Failed to extract text from PDF');
  }
};

/**
 * Generic extractor that chooses the method based on file extension
 * @param {string} filePath 
 * @param {string} mimeType 
 */
export const extractText = async (filePath, mimeType) => {
  if (mimeType === 'application/pdf') {
    return await extractTextFromPDF(filePath);
  } else if (mimeType.startsWith('image/')) {
    return await extractTextFromImage(filePath);
  } else {
    throw new Error('Unsupported file type for OCR');
  }
};
