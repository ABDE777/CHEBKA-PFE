import * as documentService from './document.service.js';
import * as ocrService from './document.ocr.js';
import * as cvGenerator from './cvGenerator.service.js';
import { syncUserWithDb } from '../users/user.service.js';
import prisma from '../../database/prisma.js';

export const upload = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    // documentService.uploadMiddleware places the file locally inside req.file
    const doc = await documentService.uploadDocument(user.id, req.file);
    res.status(201).json(doc);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMyDocuments = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const docs = await documentService.getUserDocuments(user.id);
    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching documents' });
  }
};

export const generateMyCV = async (req, res) => {
  try {
    const user = await syncUserWithDb(req.user);
    const profile = await prisma.profiles.findUnique({ where: { user_id: user.id } });
    const skills = await prisma.user_skills.findMany({ where: { user_id: user.id } });
    
    const pdfBuffer = await cvGenerator.generateCVBuffer(user, profile, skills);
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=CV_${user.username}.pdf`,
      'Content-Length': pdfBuffer.length
    });
    res.end(pdfBuffer);
  } catch (error) {
    console.error('CV Generation error:', error);
    res.status(500).json({ message: 'Error generating CV' });
  }
};

export const processDocumentOCR = async (req, res) => {
  const { id } = req.params;
  try {
    const doc = await prisma.documents.findUnique({ where: { id } });
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    
    const text = await ocrService.extractText(doc.file_path, doc.mime_type);
    
    // Update document with extracted text (assuming we have a field for it or just returning it)
    res.json({ text });
  } catch (error) {
    console.error('OCR Process error:', error);
    res.status(500).json({ message: 'Error processing OCR' });
  }
};
