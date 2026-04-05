import * as documentService from './document.service.js';
import * as documentRepo from './document.repository.js';
import * as pythonService from './pythonService.client.js';
import * as cvGenerator from './cvGenerator.service.js';
import { processEmbeddings } from './document.embeddingPipeline.js';
import { buildDocumentDisplayName } from './documentNaming.js';
import prisma from '../../database/prisma.js';
import path from 'path';
import { readFile } from 'fs/promises';
import * as userService from '../users/user.service.js';

const serializeDocument = (doc) => ({
  ...doc,
  file_size: doc.file_size ? Number(doc.file_size) : null,
  display_filename: buildDocumentDisplayName(doc),
});

const upsertStructuredCvData = async (documentId, extractedText, structuredData) => {
  if (!structuredData) {
    return;
  }

  await prisma.$executeRaw`
    INSERT INTO cv_structured_data (
      document_id,
      extracted_skills,
      extracted_experience,
      extracted_education,
      raw_text,
      parsed_at
    )
    VALUES (
      ${documentId}::uuid,
      ${JSON.stringify(structuredData.skills || [])}::jsonb,
      ${JSON.stringify(structuredData.experience || [])}::jsonb,
      ${JSON.stringify(structuredData.education || [])}::jsonb,
      ${extractedText || null},
      NOW()
    )
    ON CONFLICT (document_id) DO UPDATE
    SET
      extracted_skills = EXCLUDED.extracted_skills,
      extracted_experience = EXCLUDED.extracted_experience,
      extracted_education = EXCLUDED.extracted_education,
      raw_text = EXCLUDED.raw_text,
      parsed_at = NOW()
  `;
};

const extractPdfLocally = async (fileUrl) => {
  const { PDFParse } = await import('pdf-parse');
  const pdfParser = new PDFParse({});
  const absolutePath = path.isAbsolute(fileUrl) ? fileUrl : path.resolve(process.cwd(), fileUrl);
  const buffer = await readFile(absolutePath);
  await pdfParser.load(buffer);
  const parsed = await pdfParser.getText();
  return (parsed || '').replace(/\s+\n/g, '\n').trim();
};

const isPdfDocument = (doc) =>
  doc.mime_type === 'application/pdf' || doc.original_filename?.toLowerCase().endsWith('.pdf');

const processPdfLocally = async (documentId, fileUrl) => {
  const extractedText = await extractPdfLocally(fileUrl);
  if (!extractedText) {
    throw new Error('Local PDF extraction failed');
  }

  const embeddingResult = await processEmbeddings(documentId, extractedText);

  return {
    extractedText,
    structuredData: null,
    embeddingChunks: embeddingResult.chunksCreated || 0,
  };
};

export const upload = async (req, res) => {
  try {
    const doc = await documentService.uploadDocument(req.user.id, req.file, req.documentId);
    res.status(201).json(serializeDocument(doc));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getMyDocuments = async (req, res) => {
  try {
    const docs = await documentService.getUserDocuments(req.user.id);
    const serializedDocs = docs.map(serializeDocument);
    res.json(serializedDocs);
  } catch (error) {
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const generateMyCV = async (req, res) => {
  try {
    const user = await prisma.users.findUnique({ where: { id: req.user.id } });
    const cvData = await userService.getUserCVData(req.user.id);
    const pdfBuffer = await cvGenerator.generateCVBufferFromCvData({
      template: 'modern',
      data: cvData,
    });
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=CV_${user.username}.pdf`,
      'Content-Length': pdfBuffer.length
    });
    res.end(pdfBuffer);
  } catch (error) {
    console.error('CV Generation error:', error);
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};

export const processDocumentOCR = async (req, res) => {
  const { id } = req.params;
  try {
    const doc = await prisma.documents.findUnique({ where: { id } });
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    if (doc.owner_user_id !== req.user.id) {
      return res.status(403).json({ message: 'You can only process your own documents' });
    }

    await documentRepo.update(id, {
      parse_status: 'pending',
      embedding_status: 'pending',
      updated_at: new Date(),
    });

    const isHealthy = await pythonService.healthCheck();
    let result;

    if (isHealthy) {
      result = await pythonService.runFullPipeline(doc.file_url, id);

      if (!result) {
        if (isPdfDocument(doc)) {
          result = await processPdfLocally(id, doc.file_url);
        } else {
          throw new Error('Python service processing failed');
        }
      }
    } else if (isPdfDocument(doc)) {
      result = await processPdfLocally(id, doc.file_url);
    } else {
      return res.status(503).json({
        message: 'Python document processing service is unavailable. Local fallback currently supports PDF files only.',
      });
    }

    const updatedDoc = await documentRepo.update(id, {
      extracted_text: result.extractedText,
      parse_status: 'completed',
      embedding_status: result.embeddingChunks > 0 ? 'completed' : 'failed',
      updated_at: new Date()
    });

    try {
      await upsertStructuredCvData(id, result.extractedText, result.structuredData);
    } catch (structuredDataError) {
      console.error('Failed to upsert cv_structured_data:', structuredDataError);
    }

    res.json({
      success: true,
      text: result.extractedText,
      structuredData: result.structuredData,
      document: {
        id: updatedDoc.id,
        parse_status: updatedDoc.parse_status,
        embedding_status: updatedDoc.embedding_status,
        embedding_chunks: result.embeddingChunks || 0,
      }
    });
  } catch (error) {
    console.error('OCR Process error:', error);
    try {
      await documentRepo.update(req.params.id, {
        parse_status: 'failed',
        embedding_status: 'failed',
        updated_at: new Date()
      });
    } catch (updateError) {
      console.error('Failed to update error status:', updateError);
    }
    res.status(500).json({ message: error.message, stack: error.stack });
  }
};
