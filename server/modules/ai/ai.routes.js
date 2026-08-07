import { Router } from 'express';
import multer from 'multer';
import config from '../../config/index.js';
import * as aiController from './ai.controller.js';
import { authenticate } from '../../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (config.upload.allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
  },
});

const router = Router();

router.post(
  '/extract',
  authenticate,
  upload.fields([
    { name: 'aadhaarFront', maxCount: 1 },
    { name: 'aadhaarBack', maxCount: 1 },
    { name: 'chassisPlate', maxCount: 1 },
  ]),
  aiController.extract
);

export default router;