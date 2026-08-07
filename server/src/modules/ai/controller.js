/**
 * AI Controller
 *
 * Handles AI-powered document extraction operations.
 * Processes Aadhaar and chassis plate images to extract information.
 */

import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import AiExtraction from '../../models/AiExtraction.js';

// ======================================================
// EXTRACT FROM IMAGES
// ======================================================

export const extractFromImages = asyncHandler(async (req, res, next) => {
  const { aadhaarFront, aadhaarBack, chassisPlate } = req.files || {};
  const { documentType } = req.body;

  if (!aadhaarFront && !chassisPlate) {
    throw new AppError('At least one image is required', 400, 'VAL_001');
  }

  try {
    // TODO: Implement AI extraction using NVIDIA Vision API
    // This is a placeholder for the actual AI integration
    
    const extractionData = {
      dealer: req.dealerId,
      user: req.user.id,
      provider: 'NVIDIA',
      model: 'nemotron-nano-12b-v2-vl',
      status: 'COMPLETED',
      confidence: 85,
      extractedData: {
        // Placeholder extracted data
        customerName: 'John Doe',
        fatherName: 'Richard Doe',
        engineNumber: 'ENG123456',
        chassisNumber: 'CHS789012',
      },
      processingTime: 2500,
    };

    const extraction = await AiExtraction.create(extractionData);

    logger.info('AI extraction completed', {
      extractionId: extraction._id,
      dealerId: req.dealerId,
      userId: req.user.id,
      confidence: extraction.confidence,
    });

    return ResponseBuilder.success(
      res,
      extraction,
      'Information extracted successfully',
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    logger.error('AI extraction failed', {
      error: error.message,
      dealerId: req.dealerId,
      userId: req.user.id,
    });

    // Create failed extraction log
    await AiExtraction.create({
      dealer: req.dealerId,
      user: req.user.id,
      provider: 'NVIDIA',
      model: 'nemotron-nano-12b-v2-vl',
      status: 'FAILED',
      error: error.message,
    });

    throw new AppError('AI extraction failed. Please try manual entry.', 500, 'AI_001');
  }
});

// ======================================================
// GET EXTRACTION STATUS
// ======================================================

export const getExtractionStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const extraction = await AiExtraction.findOne({
    _id: id,
    dealer: req.dealerId,
    isDeleted: false,
  });

  if (!extraction) {
    throw new AppError('Extraction not found', 404, 'RES_001');
  }

  return ResponseBuilder.success(
    res,
    extraction,
    'Extraction status retrieved successfully'
  );
});

// ======================================================
// GET EXTRACTION HISTORY
// ======================================================

export const getExtractionHistory = asyncHandler(async (req, res, next) => {
  const { page, limit } = req.pagination;
  const { status } = req.filters;
  const { sortBy, sortOrder } = req.sort;

  // Build filter
  const filter = {
    isDeleted: false,
    dealer: req.dealerId,
  };

  if (status) filter.status = status;

  // Build sort
  const sort = { [sortBy]: sortOrder };

  // Execute query
  const [extractions, total] = await Promise.all([
    AiExtraction.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AiExtraction.countDocuments(filter),
  ]);

  return ResponseBuilder.paginated(
    res,
    extractions,
    page,
    limit,
    total,
    'Extraction history retrieved successfully'
  );
});

// ======================================================
// VERIFY EXTRACTION
// ======================================================

export const verifyExtraction = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { verified, corrections } = req.body;

  const extraction = await AiExtraction.findOne({
    _id: id,
    dealer: req.dealerId,
    isDeleted: false,
  });

  if (!extraction) {
    throw new AppError('Extraction not found', 404, 'RES_001');
  }

  // Update verification status
  extraction.verified = verified;
  extraction.verifiedBy = req.user.id;
  extraction.verifiedAt = new Date();

  if (corrections) {
    extraction.corrections = corrections;
    extraction.manualCorrections = (extraction.manualCorrections || 0) + 1;
  }

  await extraction.save();

  logger.info('Extraction verified', {
    extractionId: extraction._id,
    verified,
    userId: req.user.id,
  });

  return ResponseBuilder.success(
    res,
    extraction,
    'Extraction verified successfully'
  );
});

// ======================================================
// GET AI STATS
// ======================================================

export const getAiStats = asyncHandler(async (req, res, next) => {
  const dealerId = req.dealerId;

  const [total, completed, failed, avgConfidence] = await Promise.all([
    AiExtraction.countDocuments({ dealer: dealerId, isDeleted: false }),
    AiExtraction.countDocuments({ dealer: dealerId, status: 'COMPLETED', isDeleted: false }),
    AiExtraction.countDocuments({ dealer: dealerId, status: 'FAILED', isDeleted: false }),
    AiExtraction.aggregate([
      { $match: { dealer: dealerId, status: 'COMPLETED', isDeleted: false } },
      { $group: { _id: null, avgConfidence: { $avg: '$confidence' } } },
    ]),
  ]);

  const stats = {
    total,
    completed,
    failed,
    successRate: total > 0 ? ((completed / total) * 100).toFixed(2) : 0,
    averageConfidence: avgConfidence[0]?.avgConfidence?.toFixed(2) || 0,
  };

  return ResponseBuilder.success(
    res,
    stats,
    'AI stats retrieved successfully'
  );
});

// ======================================================
// EXPORT
// ======================================================

export default {
  extractFromImages,
  getExtractionStatus,
  getExtractionHistory,
  verifyExtraction,
  getAiStats,
};