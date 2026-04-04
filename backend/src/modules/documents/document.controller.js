import * as documentService from './document.service.js';
import { syncUserWithDb } from '../users/user.service.js';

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
