/**
 * AI Routes
 *
 * Defines all AI-powered extraction API endpoints.
 * Handles document processing and information extraction.
 */

import { Router } from 'express';
import multer from 'multer';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  extractFromImages,
  getExtractionStatus,
  getExtractionHistory,
  verifyExtraction,
  getAiStats,
} from './controller.js';

// ======================================================
// ROUTER SETUP
// ======================================================

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 3,
  },
});

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authMiddleware.authenticate);

// ======================================================
// AI ROUTES
// ======================================================

/**
 * @route   POST /api/v1/ai/extract
 * @desc    Extract information from images
 * @access  Dealer Admin, Invoice User
 */
router.post('/extract',
  authMiddleware.requireAnyPermission('ai:extract', 'invoice:create'),
  securityMiddleware.uploadRateLimiter,
  upload.fields([
    { name: 'aadhaarFront', maxCount: 1 },
    { name: 'aadhaarBack', maxCount: 1 },
    { name: 'chassisPlate', maxCount: 1 },
  ]),
  securityMiddleware.validateUploadedFile({
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxSize: 5 * 1024 * 1024, // 5MB
    maxFiles: 3,
  }),
  securityMiddleware.cleanupTempFiles,
  validateIdempotencyKey,
  asyncHandler(extractFromImages)
);

/**
 * @route   GET /api/v1/ai/extract/:id
 * @desc    Get extraction status
 * @access  Dealer Admin, Invoice User
 */
router.get('/extract/:id',
  authMiddleware.requireAnyPermission('ai:view', 'invoice:view'),
  asyncHandler(getExtractionStatus)
);

/**
 * @route   GET /api/v1/ai/history
 * @desc    Get extraction history
 * @access  Dealer Admin, Invoice User
 */
router.get('/history',
  authMiddleware.requireAnyPermission('ai:view', 'invoice:view'),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'status', 'sortBy', 'sortOrder']),
  asyncHandler(getExtractionHistory)
);

/**
 * @route   POST /api/v1/ai/extract/:id/verify
 * @desc    Verify extraction results
 * @access  Dealer Admin, Invoice User
 */
router.post('/extract/:id/verify',
  authMiddleware.requireAnyPermission('ai:verify', 'invoice:create'),
  validateIdempotencyKey,
  asyncHandler(verifyExtraction)
);

/**
 * @route   GET /api/v1/ai/stats
 * @desc    Get AI extraction statistics
 * @access  Dealer Admin
 */
router.get('/stats',
  authMiddleware.requirePermission('ai:view_stats'),
  asyncHandler(getAiStats)
);

// ======================================================
// EXPORT
// ======================================================

export default router;
