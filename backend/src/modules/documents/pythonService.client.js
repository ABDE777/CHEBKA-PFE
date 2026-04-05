import fs from 'fs';
import path from 'path';
import FormData from 'form-data';
import axios from 'axios';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get project root (backend folder parent)
const PROJECT_ROOT = path.resolve(__dirname, '../../..');

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

/**
 * Client for Python Document Processing Service
 * Handles communication with the Python microservice for CV extraction and embeddings
 */

/**
 * Extract text from a document using Python service
 * @param {string} filePath - Path to the document file
 * @param {string} mimeType - MIME type of the file
 */
export const extractText = async (filePath, mimeType) => {
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));

    const response = await axios.post(`${PYTHON_SERVICE_URL}/extract`, form, {
      headers: form.getHeaders(),
      timeout: 60000, // 60 second timeout for large files
    });

    if (response.data.success) {
      return response.data.text;
    } else {
      throw new Error(response.data.error || 'Extraction failed');
    }
  } catch (error) {
    console.error('Python service extraction error:', error.message);
    // Fallback to empty text if service is unavailable
    return '';
  }
};

/**
 * Parse CV into structured data (skills, experience, education)
 * @param {string} filePath - Path to the document file
 */
export const parseCV = async (filePath) => {
  try {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));

    const response = await axios.post(`${PYTHON_SERVICE_URL}/parse-cv`, form, {
      headers: form.getHeaders(),
      timeout: 60000,
    });

    if (response.data.success) {
      return {
        skills: response.data.skills,
        experience: response.data.experience,
        education: response.data.education,
        rawText: response.data.raw_text,
      };
    } else {
      throw new Error(response.data.error || 'CV parsing failed');
    }
  } catch (error) {
    console.error('Python service CV parsing error:', error.message);
    return null;
  }
};

/**
 * Generate embeddings from text
 * @param {string} text - Text to embed
 * @param {number} chunkSize - Size of text chunks
 * @param {number} overlap - Overlap between chunks
 */
export const generateEmbeddings = async (text, chunkSize = 500, overlap = 100) => {
  try {
    const response = await axios.post(
      `${PYTHON_SERVICE_URL}/embeddings`,
      null,
      {
        params: { text, chunk_size: chunkSize, overlap },
        timeout: 120000, // 2 minutes for embedding generation
      }
    );

    if (response.data.success) {
      return {
        chunks: response.data.chunks,
        embeddings: response.data.embeddings,
      };
    } else {
      throw new Error(response.data.error || 'Embedding generation failed');
    }
  } catch (error) {
    console.error('Python service embedding error:', error.message);
    return null;
  }
};

/**
 * Full pipeline: Extract, Parse, and Generate Embeddings
 * @param {string} filePath - Path to the document
 * @param {string} documentId - Document ID for tracking
 */
export const runFullPipeline = async (filePath, documentId) => {
  try {
    // Resolve absolute path from project root
    const absolutePath = path.isAbsolute(filePath) 
      ? filePath 
      : path.join(PROJECT_ROOT, filePath);
    
    // Check if file exists
    if (!fs.existsSync(absolutePath)) {
      console.error(`File not found: ${absolutePath}`);
      throw new Error(`File not found: ${filePath}`);
    }

    const form = new FormData();
    form.append('file', fs.createReadStream(absolutePath));
    form.append('document_id', documentId);

    const response = await axios.post(`${PYTHON_SERVICE_URL}/full-pipeline`, form, {
      headers: form.getHeaders(),
      timeout: 120000,
    });

    if (response.data.success) {
      return {
        extractedText: response.data.extracted_text,
        structuredData: response.data.structured_data,
        embeddingChunks: response.data.embedding_chunks,
      };
    } else {
      throw new Error(response.data.error || 'Pipeline failed');
    }
  } catch (error) {
    console.error('Python service pipeline error:', error.message);
    return null;
  }
};

/**
 * Health check for Python service
 */
export const healthCheck = async () => {
  try {
    const response = await axios.get(`${PYTHON_SERVICE_URL}/health`, {
      timeout: 5000,
    });
    return response.data.status === 'healthy';
  } catch (error) {
    return false;
  }
};
