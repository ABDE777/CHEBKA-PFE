import multer from 'multer';
import path from 'path';
import { ApiError } from '../utils/ApiError.js';
import httpStatus from 'http-status';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extMatch = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimeMatch = allowedTypes.test(file.mimetype);

    if (extMatch && mimeMatch) {
      return cb(null, true);
    }
    cb(new ApiError(httpStatus.BAD_REQUEST, "Seuls les fichiers JPEG, JPG, PNG et PDF sont autorisés"));
  }
});

export default upload;
