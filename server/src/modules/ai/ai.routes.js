/**
 * AI Routes
 *
 * Defines all AI-powered extraction API endpoints.
 * Handles document processing and information extraction.
 *
 * @module routes/ai
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import { validate, extractAadhaarSchema, verifyExtractionSchema } from '../invoice/invoice.validation.js';
import * as aiController from './ai.controller.js';

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authenticate);

// ======================================================
// AI EXTRACTION ENDPOINTS
// ======================================================

/**
 * @route   POST /api/v1/ai/extract/aadhaar
 * @desc    Extract customer information from Aadhaar images
 * @files   aadhaarFront (required), aadhaarBack (optional)
 * @access  Dealer Admin, Invoice User
 * @permission ai:extract
 */
router.post(
  '/extract/aadhaar',
  authorize('ai:extract', 'invoice:create'),
  validateIdempotencyKey,
  aiController.extractFromAadhaar
);

/**
 * @route   POST /api/v1/ai/extract/chassis
 * @desc    Extract vehicle information from chassis plate image
 * @files   chassisImage (required)
 * @access  Dealer Admin, Invoice User
 * @permission ai:extract
 */
router.post(
  '/extract/chassis',
  authorize('ai:extract', 'invoice:create'),
  validateIdempotencyKey,
  aiController.extractFromChassis
);

/**
 * @route   POST /api/v1/ai/extract
 * @desc    Extract from both Aadhaar and chassis in single request
 * @files   aadhaarFront (optional), aadhaarBack (optional), chassisImage (optional)
 * @access  Dealer Admin, Invoice User
 * @permission ai:extract
 */
router.post(
  '/extract',
  authorize('ai:extract', 'invoice:create'),
  validateIdempotencyKey,
  aiController.extractFromImages
);

/**
 * @route   POST /api/v1/ai/extract/verify
 * @desc    Verify extracted data manually
 * @body    extractionId, verifiedData, corrections (optional)
 * @access  Dealer Admin, Invoice User
 * @permission ai:verify
 */
router.post(
  '/extract/verify',
  authorize('ai:verify', 'invoice:create'),
  validate(verifyExtractionSchema, 'body'),
  aiController.verifyExtraction
);

/**
 * @route   GET /api/v1/ai/extract/:extractionId
 * @desc    Get extraction status and details
 * @access  Dealer Admin, Invoice User
 * @permission ai:view
 */
router.get(
  '/extract/:extractionId',
  authorize('ai:view', 'invoice:view'),
  aiController.getExtractionStatus
);

/**
 * @route   GET /api/v1/ai/extract
 * @desc    Get extraction history for dealer
 * @query   status, documentType, verificationStatus, page, limit
 * @access  Dealer Admin, Invoice User
 * @permission ai:view
 */
router.get(
  '/extract',
  authorize('ai:view', 'invoice:view'),
  aiController.getExtractionHistory
);

/**
 * @route   POST /api/v1/ai/extract/batch/verify
 * @desc    Verify multiple extractions in batch
 * @body    extractions (array)
 * @access  Dealer Admin
 * @permission ai:verify
 */
router.post(
  '/extract/batch/verify',
  authorize('ai:verify'),
  validateIdempotencyKey,
  aiController.batchVerifyExtractions
);

// ======================================================
// AI STATISTICS & MONITORING
// ======================================================

/**
 * @route   GET /api/v1/ai/stats
 * @desc    Get AI extraction statistics for dashboard
 * @access  Dealer Admin, Invoice User
 * @permission ai:view
 */
router.get(
  '/stats',
  authorize('ai:view', 'invoice:view'),
  aiController.getAiStats
);

/**
 * @route   GET /api/v1/ai/quality-metrics
 * @desc    Get AI extraction quality metrics
 * @query   period (7d, 30d, 90d, 1y)
 * @access  Dealer Admin
 * @permission ai:view
 */
router.get(
  '/quality-metrics',
  authorize('ai:view'),
  aiController.getQualityMetrics
);

export default router;
