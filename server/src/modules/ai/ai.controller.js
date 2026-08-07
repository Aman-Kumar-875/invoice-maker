/**
 * AI Controller
 *
 * Handles AI-powered document extraction operations.
 * Processes Aadhaar and chassis plate images to extract information.
 *
 * @module controllers/ai
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import * as aiService from './ai.service.js';

// ======================================================
// EXTRACT FROM AADHAAR
// ======================================================

/**
 * POST /api/v1/ai/extract/aadhaar
 * Extract customer information from Aadhaar images
 * Accepts front and optional back images
 */
export const extractFromAadhaar = asyncHandler(async (req, res, next) => {
  const files = req.files || {};
  const dealerId = req.dealerId;
  const userId = req.user.id;

  // Validate file uploads
  if (!files.aadhaarFront) {
    throw new AppError('Aadhaar front image is required', 400, 'MISSING_AADHAAR_FRONT');
  }

  try {
    const extraction = await aiService.extractFromAadhaar(
      files.aadhaarFront.data,
      files.aadhaarBack?.data || null,
      dealerId,
      userId
    );

    return ResponseBuilder.success(
      res,
      {
        extractionId: extraction._id,
        data: extraction.extractedData,
        confidence: extraction.confidence,
        status: extraction.status,
        verificationRequired: extraction.confidence < 0.9,
      },
      'Aadhaar extraction completed',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// EXTRACT FROM CHASSIS
// ======================================================

/**
 * POST /api/v1/ai/extract/chassis
 * Extract vehicle information from chassis plate image
 */
export const extractFromChassis = asyncHandler(async (req, res, next) => {
  const files = req.files || {};
  const dealerId = req.dealerId;
  const userId = req.user.id;

  // Validate file upload
  if (!files.chassisImage) {
    throw new AppError('Chassis image is required', 400, 'MISSING_CHASSIS_IMAGE');
  }

  try {
    const extraction = await aiService.extractFromChassis(
      files.chassisImage.data,
      dealerId,
      userId
    );

    return ResponseBuilder.success(
      res,
      {
        extractionId: extraction._id,
        data: extraction.extractedData,
        confidence: extraction.confidence,
        status: extraction.status,
        verificationRequired: extraction.confidence < 0.9,
      },
      'Chassis extraction completed',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// EXTRACT FROM BOTH AADHAAR AND CHASSIS
// ======================================================

/**
 * POST /api/v1/ai/extract
 * Extract from both Aadhaar and chassis in single request
 */
export const extractFromImages = asyncHandler(async (req, res, next) => {
  const files = req.files || {};
  const dealerId = req.dealerId;
  const userId = req.user.id;

  // Accept both chassisImage and chassisPlate field names
  const chassisFile = files.chassisImage || files.chassisPlate;

  if (!files.aadhaarFront && !chassisFile) {
    throw new AppError(
      'At least Aadhaar front or chassis image is required',
      400,
      'NO_IMAGES_PROVIDED'
    );
  }

  try {
    const results = {
      aadhaar: null,
      chassis: null,
    };

    // Extract Aadhaar if provided
    if (files.aadhaarFront) {
      const aadhaarExtraction = await aiService.extractFromAadhaar(
        files.aadhaarFront.data,
        files.aadhaarBack?.data || null,
        dealerId,
        userId
      );
      results.aadhaar = {
        extractionId: aadhaarExtraction._id,
        data: aadhaarExtraction.extractedData,
        confidence: aadhaarExtraction.confidence,
      };
    }

    // Extract Chassis if provided
    if (chassisFile) {
      const chassisExtraction = await aiService.extractFromChassis(
        chassisFile.data,
        dealerId,
        userId
      );
      results.chassis = {
        extractionId: chassisExtraction._id,
        data: chassisExtraction.extractedData,
        confidence: chassisExtraction.confidence,
      };
    }

    return ResponseBuilder.success(
      res,
      results,
      'Extraction completed successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// VERIFY EXTRACTION
// ======================================================

/**
 * POST /api/v1/ai/extract/verify
 * Record manual verification of extracted data
 */
export const verifyExtraction = asyncHandler(async (req, res, next) => {
  const { extractionId, verifiedData, corrections } = req.body;
  const dealerId = req.dealerId;
  const userId = req.user.id;

  if (!extractionId || !verifiedData) {
    throw new AppError('Extraction ID and verified data are required', 400, 'MISSING_FIELDS');
  }

  try {
    const extraction = await aiService.verifyExtraction(
      extractionId,
      verifiedData,
      corrections,
      dealerId,
      userId
    );

    return ResponseBuilder.success(
      res,
      {
        extractionId: extraction._id,
        verificationStatus: extraction.verificationStatus,
        verifiedAt: extraction.verifiedAt,
        correctionCount: extraction.correctionCount,
        verifiedData: extraction.verifiedData,
      },
      'Extraction verified successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// GET EXTRACTION STATUS
// ======================================================

/**
 * GET /api/v1/ai/extract/:extractionId
 * Get extraction status and details
 */
export const getExtractionStatus = asyncHandler(async (req, res, next) => {
  const { extractionId } = req.params;
  const dealerId = req.dealerId;

  try {
    const extraction = await aiService.getExtractionStatus(extractionId, dealerId);

    return ResponseBuilder.success(
      res,
      extraction,
      'Extraction details retrieved',
      HTTP_STATUS.OK
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// GET EXTRACTION HISTORY
// ======================================================

/**
 * GET /api/v1/ai/extract
 * Get extraction history for dealer
 */
export const getExtractionHistory = asyncHandler(async (req, res, next) => {
  const dealerId = req.dealerId;
  const { status, documentType, verificationStatus, page, limit } = req.query;

  try {
    const result = await aiService.getExtractionHistory(dealerId, {
      status,
      documentType,
      verificationStatus,
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20,
    });

    return ResponseBuilder.paginated(
      res,
      result.data,
      result.meta.page,
      result.meta.limit,
      result.meta.total,
      'Extraction history retrieved',
      HTTP_STATUS.OK,
      result.meta
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// GET AI STATISTICS
// ======================================================

/**
 * GET /api/v1/ai/stats
 * Get AI extraction statistics for dashboard
 */
export const getAiStats = asyncHandler(async (req, res, next) => {
  const dealerId = req.dealerId;

  try {
    const stats = await aiService.getAiStats(dealerId);

    return ResponseBuilder.success(
      res,
      stats,
      'AI statistics retrieved',
      HTTP_STATUS.OK
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// BATCH VERIFICATION
// ======================================================

/**
 * POST /api/v1/ai/extract/batch/verify
 * Verify multiple extractions in batch
 */
export const batchVerifyExtractions = asyncHandler(async (req, res, next) => {
  const { extractions } = req.body;
  const dealerId = req.dealerId;
  const userId = req.user.id;

  if (!Array.isArray(extractions) || extractions.length === 0) {
    throw new AppError('Extractions array is required', 400, 'INVALID_INPUT');
  }

  try {
    const results = [];
    const errors = [];

    for (const extraction of extractions) {
      try {
        const result = await aiService.verifyExtraction(
          extraction.extractionId,
          extraction.verifiedData,
          extraction.corrections,
          dealerId,
          userId
        );
        results.push(result);
      } catch (error) {
        errors.push({
          extractionId: extraction.extractionId,
          error: error.message,
        });
      }
    }

    return ResponseBuilder.success(
      res,
      {
        successful: results,
        failed: errors,
        summary: {
          total: extractions.length,
          successful: results.length,
          failed: errors.length,
        },
      },
      'Batch verification completed',
      HTTP_STATUS.OK
    );
  } catch (error) {
    throw error;
  }
});

// ======================================================
// AI QUALITY METRICS
// ======================================================

/**
 * GET /api/v1/ai/quality-metrics
 * Get AI extraction quality metrics
 */
export const getQualityMetrics = asyncHandler(async (req, res, next) => {
  const { period = '30d' } = req.query;
  const dealerId = req.dealerId;

  try {
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    if (period === '7d') startDate.setDate(startDate.getDate() - 7);
    else if (period === '30d') startDate.setDate(startDate.getDate() - 30);
    else if (period === '90d') startDate.setDate(startDate.getDate() - 90);
    else if (period === '1y') startDate.setFullYear(startDate.getFullYear() - 1);

    // Calculate metrics
    const metrics = {
      totalExtractions: 0,
      successfulExtractions: 0,
      failedExtractions: 0,
      averageConfidence: 0,
      verificationRate: 0,
      correctionRate: 0,
      averageProcessingTime: 0,
    };

    // TODO: Implement actual metrics calculation from AiExtraction model

    return ResponseBuilder.success(
      res,
      metrics,
      'Quality metrics retrieved',
      HTTP_STATUS.OK
    );
  } catch (error) {
    throw error;
  }
});

export default {
  extractFromAadhaar,
  extractFromChassis,
  extractFromImages,
  verifyExtraction,
  getExtractionStatus,
  getExtractionHistory,
  getAiStats,
  batchVerifyExtractions,
  getQualityMetrics,
};
