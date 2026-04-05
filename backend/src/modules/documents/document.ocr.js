import fs from 'fs';
import Tesseract from 'tesseract.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParseModule = require('pdf-parse');
// pdf-parse exports PDFParse method, not a default function
const pdfParse = pdfParseModule.PDFParse || pdfParseModule.default || pdfParseModule;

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
    
    // Check if pdf-parse is available
    if (typeof pdfParse !== 'function') {
      console.error('pdf-parse is not a function, type:', typeof pdfParse);
      throw new Error('PDF parsing library not loaded correctly');
    }
    
    const data = await new pdfParse(dataBuffer);
    
    if (!data || !data.text) {
      throw new Error('PDF parsed but no text extracted');
    }
    
    return data.text;
  } catch (error) {
    console.error('PDF Parse error:', error.message);
    // Return empty text but don't crash - caller can handle gracefully
    return '';
  }
};

/**
 * Generic extractor that chooses the method based on file extension
 * @param {string} filePath 
 * @param {string} mimeType 
 */
export const extractText = async (filePath, mimeType) => {
  try {
    if (mimeType === 'application/pdf') {
      return await extractTextFromPDF(filePath);
    } else if (mimeType.startsWith('image/')) {
      return await extractTextFromImage(filePath);
    } else {
      console.warn('Unsupported file type for OCR:', mimeType);
      return '';
    }
  } catch (error) {
    console.error('Extract text error:', error.message);
    return '';
  }
};
